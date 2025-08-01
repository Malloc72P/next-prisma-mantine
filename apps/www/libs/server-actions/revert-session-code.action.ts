'use server';

import {
  RevertSessionCodeActionParam,
  RevertSessionCodeActionResult,
} from '@libs/dto/chat-session/revert-session-code.dto';
import { ServerError } from '@libs/error/common.error';
import { prisma } from '@libs/prisma-client';
import { handleServerActionError } from './etc/handle-server-action-error';
import { IServerActionResponse } from './etc/server-action-interface';
import { ServerActionResult } from './etc/server-action-result';
import { validateUserAction } from './validate-user.action';

/**
 * 체팅세션의 코드를 특정 메시지로 되돌리는 액션
 */
export async function revertSessionCodeAction({
  sessionId,
  targetMessageId,
}: RevertSessionCodeActionParam): Promise<IServerActionResponse<RevertSessionCodeActionResult>> {
  try {
    const user = await validateUserAction();

    const chatSession = await prisma.chatSession.findUniqueOrThrow({
      where: { id: sessionId, ownerId: user.id },
      select: { id: true },
    });

    const targetMessage = await prisma.chatMessage.findUniqueOrThrow({
      where: {
        id: targetMessageId,
      },
    });

    if (!targetMessage.sourceCode) {
      throw new ServerError('코드를 되돌릴 수 없습니다. 해당 메시지에 코드가 없습니다.');
    }

    await prisma.chatSession.update({
      where: { id: chatSession.id },
      data: {
        sourceCode: targetMessage.sourceCode,
      },
    });

    const data: RevertSessionCodeActionResult = {
      success: true,
      sourceCode: targetMessage.sourceCode,
    };

    return new ServerActionResult(data).toPlain();
  } catch (error) {
    return handleServerActionError(error, {
      invoker: 'updateCodeAction',
      zodErrorMessage: '코드를 업데이트할 수 없습니다. 입력을 확인해주세요.',
    });
  }
}
