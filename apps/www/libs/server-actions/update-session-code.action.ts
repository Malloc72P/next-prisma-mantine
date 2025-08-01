'use server';

import {
  UpdateSessionCodeActionParam,
  UpdateSessionCodeActionResult,
} from '@libs/dto/chat-session/update-session-code.dto';
import { prisma } from '@libs/prisma-client';
import { handleServerActionError } from './etc/handle-server-action-error';
import { IServerActionResponse } from './etc/server-action-interface';
import { ServerActionResult } from './etc/server-action-result';
import { validateUserAction } from './validate-user.action';

export async function updateSessionCodeAction({
  sessionId,
  sourceCode,
}: UpdateSessionCodeActionParam): Promise<IServerActionResponse<UpdateSessionCodeActionResult>> {
  try {
    const user = await validateUserAction();

    const chatSession = await prisma.chatSession.findUniqueOrThrow({
      where: { id: sessionId, ownerId: user.id },
      select: { id: true },
    });

    await prisma.chatSession.update({
      where: { id: chatSession.id },
      data: {
        sourceCode,
      },
    });

    const data: UpdateSessionCodeActionResult = {
      success: true,
    };

    return new ServerActionResult(data).toPlain();
  } catch (error) {
    return handleServerActionError(error, {
      invoker: 'updateCodeAction',
      zodErrorMessage: '코드를 업데이트할 수 없습니다. 입력을 확인해주세요.',
    });
  }
}
