'use server';

import { UnauthenticatedError } from '@libs/error/user.error';
import { Mapper } from '@libs/mapper';
import { prisma } from '@libs/prisma-client';
import { getServerSession } from 'next-auth';
import { handleServerActionError } from '../etc/handle-server-action-error';
import { IServerActionResponse } from '../etc/server-action-interface';
import { ServerActionResult } from '../etc/server-action-result';
import { requestAI, requestAIWithDummy } from './request-ai';
import { CreateChatActionParam, CreateChatActionResult } from '@libs/dto';
import { validateUserAction } from '../validate-user.action';

/**
 * 체팅 메시지 생성 액션을 처리합니다.
 * 이 액션은 사용자가 입력한 질문 메시지를 기반으로 AI에게 요청을 보내고,
 * AI의 응답을 받아 해당 응답을 데이터베이스에 저장합니다.
 * 또한, 생성된 차트의 소스코드를 업데이트합니다.
 *
 * @param CreateChatActionParam - 체팅 메시지 생성에 필요한 파라미터
 * @param CreateChatActionParam.sessionId - 체팅 세션의 ID
 * @param CreateChatActionParam.content - 사용자가 입력한 질문 메시지 내용
 * @returns CreateChatActionResult - 생성된 체팅 메시지와 AI의 응답, 차트 소스코드가 포함된 결과 DTO
 */
export async function createChatAction({
  sessionId,
  content,
}: CreateChatActionParam): Promise<IServerActionResponse<CreateChatActionResult>> {
  try {
    const user = await validateUserAction();

    const chatSession = await prisma.chatSession.findUnique({
      where: { id: sessionId, ownerId: user.id },
      include: {
        datasets: true,
        messages: true,
      },
    });

    if (!chatSession) {
      throw new UnauthenticatedError('해당 채팅 세션을 찾을 수 없습니다.');
    }

    let { stringifiedCode } = await requestAI({
      content,
      chatSession,
      targetComponent: chatSession.targetComponent,
    });

    // let { stringifiedCode } = await requestAIWithDummy({
    //   content,
    //   chatSession,
    //   targetComponent: chatSession.targetComponent,
    // });

    const data: CreateChatActionResult = await saveEntities(content, chatSession, stringifiedCode);

    return new ServerActionResult(data).toPlain();
  } catch (error) {
    return handleServerActionError(error, {
      invoker: 'createChatAction',
      zodErrorMessage: '체팅 메시지를 생성할 수 없습니다. 입력을 확인해주세요.',
    });
  }
}

/**
 * 체팅 메시지 생성 결과에 해당하는 엔티티를 데이터베이스에 저장합니다.
 * 이 함수는 사용자의 질문 메시지와 AI의 응답 메시지를 저장하고, 생성된 차트의 소스코드를 업데이트합니다.
 * 저장되는 엔티티는 다음과 같습니다:
 * - 사용자 질문 메시지 (QUESTION 타입)
 * - AI의 응답 메시지 (ANSWER 타입)
 * - 생성된 차트의 소스코드(ChatSession의 sourceCode 필드)
 *
 * 주의. 해당 함수는 트랜잭션으로 실행되므로, 불필요한 비동기작업(예: API 호출 등)은 포함하지 않아야 합니다.
 *
 * @param content 사용자 질문 메시지 내용
 * @param chatSession 메시지가 소속한 채팅 세션
 * @param sourceCode AI 답변으로 생성된 차트의 소스코드
 * @returns 엔티티 생성 결과(DTO 형태)
 */
async function saveEntities(
  content: string,
  chatSession: { id: string },
  sourceCode: string
): Promise<CreateChatActionResult> {
  return await prisma.$transaction(async (tx) => {
    /**
     * 사용자 질문 메시지를 데이터베이스에 저장합니다.
     * 이 메시지는 사용자가 요청한 차트에 대한 질문을 나타냅니다.
     */
    const message = await tx.chatMessage.create({
      data: {
        type: 'QUESTION',
        content,
        chatSessionId: chatSession.id,
      },
    });

    /**
     * 차트 생성 요청에 대한 응답 메시지를 데이터베이스에 저장합니다.
     * @TODO 여기서는 GrayParrot API로부터 받은 응답을 사용하여 적절한 응답 메시지를 생성해야 합니다.
     * 현재는 단순한 안내 메시지를 사용하고 있습니다.
     */
    const answer = await tx.chatMessage.create({
      data: {
        type: 'ANSWER',
        content: `요청하신 차트를 생성했습니다!  
우측 패널의 미리보기 및 소스코드를 확인하세요.`,
        sourceCode: sourceCode,
        chatSessionId: chatSession.id,
      },
    });

    await tx.chatSession.update({
      where: { id: chatSession.id },
      data: {
        sourceCode: sourceCode,
      },
    });

    return {
      message: Mapper.chatMessage.toChatMessageDto(message),
      answer: Mapper.chatMessage.toChatMessageDto(answer),
      sourceCode: sourceCode,
    };
  });
}
