'use server';

import { AddDatasetToSessionParam, AddDatasetToSessionResult } from '@libs/dto/chat-session';
import { Mapper } from '@libs/mapper';
import { prisma } from '@libs/prisma-client';
import { handleServerActionError } from './etc/handle-server-action-error';
import { ServerActionError } from './etc/server-action-error';
import { IServerActionResponse } from './etc/server-action-interface';
import { ServerActionResult } from './etc/server-action-result';
import { validateUserAction } from './validate-user.action';

/**
 * 체팅 세션에 데이터셋을 연결하는 액션입니다.
 */
export async function addDatasetToSessionAction({
  sessionId,
  datasetId,
}: AddDatasetToSessionParam): Promise<IServerActionResponse<AddDatasetToSessionResult>> {
  try {
    const user = await validateUserAction();

    const chatSession = await prisma.chatSession.findUnique({
      where: {
        ownerId: user.id,
        id: sessionId,
      },
    });

    if (!chatSession) {
      throw new ServerActionError('채팅 세션을 찾을 수 없습니다');
    }

    const isAlreadyExist = await prisma.sessionDataset.findUnique({
      where: {
        datasetId_chatSessionId: {
          datasetId,
          chatSessionId: sessionId,
        },
      },
    });

    console.log(isAlreadyExist);

    if (isAlreadyExist) {
      throw new ServerActionError('이미 추가된 데이터셋입니다.');
    }

    const dataset = await prisma.sessionDataset.create({
      data: {
        chatSessionId: sessionId,
        datasetId,
      },
    });

    const data: AddDatasetToSessionResult = {
      dataset: Mapper.sessionDataset.toSessionDatasetDto(dataset),
    };

    return new ServerActionResult(data).toPlain();
  } catch (error) {
    return handleServerActionError(error, {
      invoker: 'addDatasetToSession',
      zodErrorMessage: '데이터셋을 세션에 추가할 수 없습니다. 입력을 확인해주세요.',
    });
  }
}
