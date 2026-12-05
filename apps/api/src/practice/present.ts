export type LoadedChoice = {
  id: string;
  text: string;
  isCorrect: boolean;
};

export type LoadedQuestion = {
  id: string;
  prompt: string;
  choices: LoadedChoice[];
};

export type LoadedBlock = {
  id: string;
  topicId: string;
  topicTitle: string;
  blockNumber: number;
  questions: LoadedQuestion[];
};

export type PublicChoice = { id: string; text: string };
export type PublicQuestion = { id: string; prompt: string; choices: PublicChoice[] };
export type PublicBlock = {
  id: string;
  topicId: string;
  topicTitle: string;
  blockNumber: number;
  questions: PublicQuestion[];
};

export type ReviewQuestion = {
  id: string;
  prompt: string;
  selectedText: string | null;
  correctText: string;
  isCorrect: boolean;
};

export type AttemptReview = {
  id: string;
  topicId: string;
  topicTitle: string;
  blockId: string;
  blockNumber: number;
  correct: number;
  total: number;
  percent: number;
  createdAt: string;
  questions: ReviewQuestion[];
};

export type StoredSelection = {
  choiceId: string | null;
  isCorrect: boolean;
};

export function publicBlock(block: LoadedBlock): PublicBlock {
  return {
    id: block.id,
    topicId: block.topicId,
    topicTitle: block.topicTitle,
    blockNumber: block.blockNumber,
    questions: block.questions.map((question) => ({
      id: question.id,
      prompt: question.prompt,
      choices: question.choices.map((choice) => ({ id: choice.id, text: choice.text }))
    }))
  };
}

export function buildReview(
  block: LoadedBlock,
  meta: { id: string; correct: number; total: number; percent: number; createdAt: string },
  selected: ReadonlyMap<string, StoredSelection>
): AttemptReview {
  return {
    id: meta.id,
    topicId: block.topicId,
    topicTitle: block.topicTitle,
    blockId: block.id,
    blockNumber: block.blockNumber,
    correct: meta.correct,
    total: meta.total,
    percent: meta.percent,
    createdAt: meta.createdAt,
    questions: block.questions.flatMap((question) => {
      const answer = selected.get(question.id);
      if (!answer) return [];
      const selectedChoice = question.choices.find((choice) => choice.id === answer.choiceId);
      const correctChoice = question.choices.find((choice) => choice.isCorrect);
      return [{
        id: question.id,
        prompt: question.prompt,
        selectedText: selectedChoice?.text ?? null,
        correctText: correctChoice?.text ?? "",
        isCorrect: answer.isCorrect
      }];
    })
  };
}
