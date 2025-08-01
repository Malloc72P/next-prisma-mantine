import { ChatSessionWithDsAndMsgs } from '@libs/types/chat-session.entity';
import dsMetas from '@libs/constants/dataset.meta.json';
import { DatasetMetadata } from '@libs/types/dataset';
import { ChatMessage } from '@prisma/client';

export const ERROR_MESSAGE = '차트 생성 요청에 실패했습니다.';

export interface BuildPromptProps {
  content: string;
  chatSession: ChatSessionWithDsAndMsgs;
}

export function buildPrompt({ chatSession, content }: BuildPromptProps): string {
  const requestedDsList = chatSession.datasets
    .map((ds) => dsMetas.list.find((meta) => meta.id === ds.datasetId) as DatasetMetadata)
    .filter(Boolean)
    .map(({ example, description, filename, ...meta }) => ({ ...meta }));

  return `
# 사용자 요청

${content}

# 추가 요구사항

### 기존 소스코드

- 기존 차트 설정은 다음과 같습니다.
\`\`\`json
${chatSession.sourceCode}
\`\`\`
- 사용자가 이전에 요청한 차트 설정을 수정해주길 바라는 상황인 경우, 기존 차트 설정을 참고하여 새로운 차트 설정을 생성해 주세요.

### 코드 생성 요구사항

- 히스토리에서 Human prefix가 붙은 내용은 사용자가 이전에 요청한 내용이니, 추가 답변은 이를 고려해야 합니다.

### 데이터셋 요구사항

#### 사용 가능한 데이터셋

- 사용자 요청에서 언급된 데이터셋 정보는 아래와 같으니 참고해서 답변하세요.

${JSON.stringify(requestedDsList)}

#### 요구사항

- 데이터셋의 id를 변수명으로 사용하세요.
- config는 해당 변수가 이미 선언되어 있다고 가정하고 작성하세요.
    ex: series: { data: exampleDs }
- 데이터는 객체 배열이고, 객체의 포맷은 데이터셋 스키마에 정의되어 있으니 참고하세요.
- 필요한 경우 데이터셋을 가공해서 사용할 수 있습니다.
    ex: series: { data: exampleDs.map(d => d.value) }
- 사용 가능한 데이터셋에 있는 데이터만 사용하세요.  
  config에는 사용 가능한 데이터셋에서 언급하지 않은 데이터셋을 사용해선 안됩니다.
- 만약 사용 가능한 데이터셋이 없다면, 더미데이터 리터럴을 임의로 생성하여 사용하세요  
`;
}

export interface BuildHistoryProps {
  chatSession: ChatSessionWithDsAndMsgs;
}

export function buildHistory({ chatSession }: BuildHistoryProps): string {
  const { messages } = chatSession;

  let index = 0;
  const historyContent = messages
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    .map((m) => {
      const isQuestion = m.type === 'QUESTION';

      const role = isQuestion ? `Human` : `AI`;
      const prefix = `${role}[${index + 1}]: `;

      const historyContent = isQuestion ? m.content : m.sourceCode;
      const history = prefix + historyContent;

      if (m.type === 'ANSWER') {
        index++;
      }

      return history;
    })
    .join('\n');

  return historyContent;
}
