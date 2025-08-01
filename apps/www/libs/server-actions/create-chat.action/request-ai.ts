import { ApplicationError } from '@libs/error/common.error';
import { buildHistory, buildPrompt, ERROR_MESSAGE } from './create-chat-util';
import { ChatSession, TargetComponentType } from '@prisma/client';
import { barChartConfig } from '../../../prisma/seeders/chart-config';
import prettier from 'prettier';
import { ApiLinkMap } from '@libs/link-map';
import { ChatSessionWithDsAndMsgs } from '@libs/types/chat-session.entity';

export type IRequestAiFn = (parma: {
  content: string;
  chatSession: ChatSessionWithDsAndMsgs;
  targetComponent: TargetComponentType;
}) => Promise<{
  stringifiedCode: string;
}>;

export const requestAIWithDummy: IRequestAiFn = async ({}) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        stringifiedCode: barChartConfig,
      });
    }, 500);
  });
};

export const requestAI: IRequestAiFn = async ({ content, chatSession, targetComponent }) => {
  try {
    const url = ApiLinkMap.grayParrot.chat();
    const query = buildPrompt({ content, chatSession });
    const history = buildHistory({ chatSession });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-session-id': chatSession.id,
      },
      body: JSON.stringify({
        product: targetComponent.toLowerCase(),
        query: query,
        history,
      }),
    });

    if (!response.ok) {
      const detail = await resolveErrorMessage(response);
      console.error('Request AI Failed!', response.status, response.statusText, detail);

      throw new ApplicationError(ERROR_MESSAGE, {
        detail,
      });
    }

    const { result } = await response.json();
    const receivedContent = await safeParseCode(result);

    /**
     * 차트 생성 요청에 대한 응답으로 받은 차트 설정을 JSON 형태로 변환합니다.
     * 만약 JSON 파싱에 실패하면 예외를 발생시킵니다.
     */
    return {
      stringifiedCode: receivedContent,
    };
  } catch (error) {
    console.error('Error in requestAI:', error);

    if (error instanceof ApplicationError) {
      throw error; // 이미 처리된 ApplicationError는 그대로 던집니다.
    }

    throw new ApplicationError(ERROR_MESSAGE, {
      detail: error instanceof Error ? error.message : 'Unknown error occurred',
    });
  }
};

async function safeParseCode(receivedContent: any) {
  try {
    const code = await prettier.format(`const config = ${receivedContent};`, {
      parser: 'babel',
      semi: true,
      singleQuote: false,
    });

    return code;
  } catch (error) {
    console.error(
      'GrayParrot에서 응답한 데이터를 파싱하지 못했습니다. receivedContent: ',
      receivedContent
    );
    console.error(error);

    throw new ApplicationError(ERROR_MESSAGE, {
      originalError: error,
    });
  }
}

async function resolveErrorMessage(response: Response) {
  try {
    return await response.text();
  } catch (error) {
    return 'UNKNOWN';
  }
}
