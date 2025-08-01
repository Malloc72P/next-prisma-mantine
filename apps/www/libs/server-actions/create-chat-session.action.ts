'use server';

import { CreateChatSessionActionParam, CreateChatSessionActionResult } from '@libs/dto';
import { Mapper } from '@libs/mapper';
import { prisma } from '@libs/prisma-client';
import { handleServerActionError } from './etc/handle-server-action-error';
import { IServerActionResponse } from './etc/server-action-interface';
import { ServerActionResult } from './etc/server-action-result';
import { validateUserAction } from './validate-user.action';
import { CommonConstants } from '@libs/constants/common';

/**
 * 체팅 세션을 생성하는 액션입니다.
 */
export async function createChatSessionAction({
  title,
  targetComponent,
}: CreateChatSessionActionParam): Promise<IServerActionResponse<CreateChatSessionActionResult>> {
  try {
    const user = await validateUserAction();

    const chatSession = await prisma.chatSession.create({
      data: {
        title,
        targetComponent,
        sourceCode: CommonConstants.sourceCode.initialCode,
        owner: {
          connect: {
            id: user.id,
          },
        },
      },
    });

    const data: CreateChatSessionActionResult = {
      chatSession: Mapper.chatSession.toChatSessionDto(chatSession),
    };

    return new ServerActionResult(data).toPlain();
  } catch (error) {
    return handleServerActionError(error, {
      invoker: 'createChatSessionAction',
      zodErrorMessage: '채팅 세션을 생성할 수 없습니다. 입력을 확인해주세요.',
    });
  }
}
