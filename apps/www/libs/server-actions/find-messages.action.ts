'use server';

import { prisma } from '@libs/prisma-client';
import { handleServerActionError } from './etc/handle-server-action-error';
import { IServerActionResponse } from './etc/server-action-interface';
import { ServerActionResult } from './etc/server-action-result';
import { FindMessagesActionParam, FindMessagesActionResult } from '@libs/dto';
import { validateUserAction } from './validate-user.action';

export async function findMessagesAction({
  chatSessionId,
}: FindMessagesActionParam): Promise<IServerActionResponse<FindMessagesActionResult>> {
  try {
    const user = await validateUserAction();

    const session = await prisma.chatSession.findUnique({
      where: { id: chatSessionId, ownerId: user.id },
      include: { messages: true },
    });

    if (!session) {
      throw new ServerActionResult('채팅 세션을 찾을 수 없습니다');
    }

    const messages = session.messages;

    const data: FindMessagesActionResult = {
      messages: messages.map((m) => ({
        id: m.id,
        content: m.content,
        type: m.type,
      })),
    };

    return new ServerActionResult(data).toPlain();
  } catch (error) {
    return handleServerActionError(error, {
      invoker: 'findMessagesAction',
      zodErrorMessage: '메시지를 찾을 수 없습니다. 입력을 확인해주세요.',
    });
  }
}
