export type AnswerKey = {
  questionId: string;
  correctChoiceId: string;
  choiceIds: string[];
};

export type SubmittedAnswer = {
  questionId: string;
  choiceId: string | null;
};

export type GradedAnswer = {
  questionId: string;
  selectedChoiceId: string | null;
  correctChoiceId: string;
  isCorrect: boolean;
};

export type ScoreResult = {
  correct: number;
  total: number;
  percent: number;
  graded: GradedAnswer[];
};

export function scoreAnswers(keys: AnswerKey[], submitted: SubmittedAnswer[]): ScoreResult {
  const graded = keys.map((key) => {
    const raw = submitted.find((item) => item.questionId === key.questionId)?.choiceId ?? null;
    const selectedChoiceId = raw && key.choiceIds.includes(raw) ? raw : null;
    return {
      questionId: key.questionId,
      selectedChoiceId,
      correctChoiceId: key.correctChoiceId,
      isCorrect: selectedChoiceId !== null && selectedChoiceId === key.correctChoiceId
    };
  });
  const correct = graded.filter((item) => item.isCorrect).length;
  const total = keys.length;
  const percent = total ? Math.round((correct / total) * 100) : 0;
  return { correct, total, percent, graded };
}
