'use server';

import {
  RenameChatSessionActionParam,
  RenameChatSessionActionParamSchema,
  RenameChatSessionActionResult,
} from '@libs/dto';
import { prisma } from '@libs/prisma-client';
import { handleServerActionError } from './etc/handle-server-action-error';
import { IServerActionResponse } from './etc/server-action-interface';
import { ServerActionResult } from './etc/server-action-result';
import { validateUserAction } from './validate-user.action';

export async function renameChatSessionAction(
  param: RenameChatSessionActionParam
): Promise<IServerActionResponse<RenameChatSessionActionResult>> {
  try {
    const { chatSessionId, newName } = RenameChatSessionActionParamSchema.parse(param);

    const user = await validateUserAction();

    const updatedSession = await prisma.chatSession.update({
      where: {
        id: chatSessionId,
        ownerId: user.id,
      },
      data: {
        title: newName,
      },
    });

    const data: RenameChatSessionActionResult = {
      newName: updatedSession.title,
    };

    return new ServerActionResult(data).toPlain();
  } catch (error) {
    return handleServerActionError(error, {
      invoker: 'renameChatSessionAction',
      zodErrorMessage: '채팅 세션 이름을 변경할 수 없습니다. 입력을 확인해주세요.',
    });
  }
}
