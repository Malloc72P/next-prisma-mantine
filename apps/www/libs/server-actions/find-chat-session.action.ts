'use server';

import { FindChatSessionActionParam, FindChatSessionActionResult } from '@libs/dto';

import { Mapper } from '@libs/mapper';
import { prisma } from '@libs/prisma-client';
import { handleServerActionError } from './etc/handle-server-action-error';
import { ServerActionError } from './etc/server-action-error';
import { IServerActionResponse } from './etc/server-action-interface';
import { ServerActionResult } from './etc/server-action-result';
import { validateUserAction } from './validate-user.action';

export async function findChatSessionAction({
  sessionId,
}: FindChatSessionActionParam): Promise<IServerActionResponse<FindChatSessionActionResult>> {
  try {
    const user = await validateUserAction();

    const chatSession = await prisma.chatSession.findUnique({
      select: {
        id: true,
        title: true,
        targetComponent: true,
        createdAt: true,
        updatedAt: true,
        sourceCode: true,
        datasets: {
          select: {
            id: true,
            chatSessionId: true,
            datasetId: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
      where: {
        id: sessionId,
        ownerId: user.id,
      },
    });

    if (!chatSession) {
      throw new ServerActionError('채팅 세션을 찾을 수 없습니다', []);
    }

    const data: FindChatSessionActionResult = {
      chatSession: Mapper.chatSession.toChatSessionDetailDto(chatSession),
    };

    return new ServerActionResult(data).toPlain();
  } catch (error) {
    return handleServerActionError(error, {
      invoker: 'findChatSessionAction',
      zodErrorMessage: '채팅 세션을 찾을 수 없습니다. 입력을 확인해주세요.',
    });
  }
}
