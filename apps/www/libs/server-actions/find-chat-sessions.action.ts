'use server';

import { FindChatSessionsActionParam, FindChatSessionsActionResult } from '@libs/dto';
import { Mapper } from '@libs/mapper';
import { prisma } from '@libs/prisma-client';
import { handleServerActionError } from './etc/handle-server-action-error';
import { IServerActionResponse } from './etc/server-action-interface';
import { ServerActionResult } from './etc/server-action-result';
import { validateUserAction } from './validate-user.action';

export async function findChatSessionsAction({}: FindChatSessionsActionParam): Promise<
  IServerActionResponse<FindChatSessionsActionResult>
> {
  try {
    const user = await validateUserAction();

    const chatSessions = await prisma.chatSession.findMany({
      select: {
        id: true,
        title: true,
        targetComponent: true,
        createdAt: true,
        updatedAt: true,
      },
      where: {
        ownerId: user.id,
      },
    });

    const data: FindChatSessionsActionResult = {
      chatSessions: chatSessions.map(Mapper.chatSession.toChatSessionDto),
    };

    return new ServerActionResult(data).toPlain();
  } catch (error) {
    return handleServerActionError(error, {
      invoker: 'findChatSessionsAction',
      zodErrorMessage: '채팅 세션을 찾을 수 없습니다. 입력을 확인해주세요.',
    });
  }
}
