'use server';

import { DeleteDsFromSessionParam, DeleteDsFromSessionResult } from '@libs/dto/chat-session';
import { prisma } from '@libs/prisma-client';
import { handleServerActionError } from './etc/handle-server-action-error';
import { ServerActionError } from './etc/server-action-error';
import { IServerActionResponse } from './etc/server-action-interface';
import { ServerActionResult } from './etc/server-action-result';
import { validateUserAction } from './validate-user.action';

/**
 * 체팅 세션에서 데이터셋을 삭제하는 액션입니다.
 */
export async function deleteDatasetFromSessionAction({
  sessionId,
  datasetId,
}: DeleteDsFromSessionParam): Promise<IServerActionResponse<DeleteDsFromSessionResult>> {
  try {
    const user = await validateUserAction();

    const sessionDS = await prisma.sessionDataset.findUnique({
      where: {
        datasetId_chatSessionId: {
          datasetId,
          chatSessionId: sessionId,
        },
      },
      include: {
        chatSession: true,
      },
    });

    if (!sessionDS) {
      throw new ServerActionError(
        '데이터셋을 찾을 수 없습니다. 이미 삭제되었거나 해당 세션에 추가되지 않은 데이터셋입니다.'
      );
    }

    if (sessionDS.chatSession.ownerId !== user.id) {
      throw new ServerActionError('해당 세션에 대한 권한이 없습니다.');
    }

    await prisma.sessionDataset.delete({
      where: {
        datasetId_chatSessionId: {
          datasetId,
          chatSessionId: sessionId,
        },
      },
    });

    const data: DeleteDsFromSessionResult = {
      success: true,
    };

    return new ServerActionResult(data).toPlain();
  } catch (error) {
    return handleServerActionError(error, {
      invoker: 'deleteDatasetFromSessionAction',
      zodErrorMessage: '데이터셋을 삭제할 수 없습니다. 입력을 확인해주세요.',
    });
  }
}
