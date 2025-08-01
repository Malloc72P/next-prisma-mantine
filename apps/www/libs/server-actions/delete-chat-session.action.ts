'use server';

import {
  DeleteChatSessionActionParam,
  DeleteChatSessionActionParamSchema,
  DeleteChatSessionActionResult,
} from '@libs/dto';
import { prisma } from '@libs/prisma-client';
import { handleServerActionError } from './etc/handle-server-action-error';
import { IServerActionResponse } from './etc/server-action-interface';
import { ServerActionResult } from './etc/server-action-result';
import { validateUserAction } from './validate-user.action';

export async function deleteChatSessionAction(
  param: DeleteChatSessionActionParam
): Promise<IServerActionResponse<DeleteChatSessionActionResult>> {
  try {
    const { chatSessionId } = DeleteChatSessionActionParamSchema.parse(param);

    const user = await validateUserAction();

    await prisma.chatSession.delete({
      where: {
        id: chatSessionId,
        ownerId: user.id,
      },
    });

    const data: DeleteChatSessionActionResult = {
      success: true,
    };

    return new ServerActionResult(data).toPlain();
  } catch (error) {
    return handleServerActionError(error, {
      invoker: 'deleteChatSessionAction',
      zodErrorMessage: '채팅 세션을 삭제할 수 없습니다. 입력을 확인해주세요.',
    });
  }
}
