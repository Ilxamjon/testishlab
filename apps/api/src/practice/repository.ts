import { and, asc, count, desc, eq, inArray } from "drizzle-orm";
import type { LanguageCode } from "@testishlab/shared";
import {
  getDatabase,
  grades,
  gradeSubjects,
  practiceAttemptAnswers,
  practiceAttempts,
  practiceBlocks,
  practiceChoices,
  practiceChoiceTranslations,
  practiceQuestions,
  practiceQuestionTranslations,
  students,
  subjects,
  topics,
  topicTranslations
} from "@testishlab/database";
import { buildReview, publicBlock, type AttemptReview, type LoadedBlock, type PublicBlock } from "./present.js";
import { scoreAnswers, type SubmittedAnswer } from "./score.js";

export type { AttemptReview, PublicBlock, SubmittedAnswer };

export type PracticeBlockSummary = {
  id: string;
  number: number;
  questionCount: number;
  completed: boolean;
  bestPercent: number | null;
};

export type PracticeTopicSummary = {
  id: string;
  slug: string;
  title: string;
  blocks: PracticeBlockSummary[];
};

export type PracticeAttemptSummary = {
  id: string;
  topicId: string;
  topicTitle: string;
  blockId: string;
  blockNumber: number;
  correct: number;
  total: number;
  percent: number;
  createdAt: string;
};

export type PracticeOverview = {
  topics: PracticeTopicSummary[];
  attempts: PracticeAttemptSummary[];
};

export type OwnedStudent = { id: string; gradeNumber: 3 | 4 };

export interface PracticeRepository {
  getOwnedStudent(parentId: string, studentId: string): Promise<OwnedStudent | null>;
  listPractice(studentId: string, gradeNumber: 3 | 4, language: LanguageCode): Promise<PracticeOverview>;
  getBlock(gradeNumber: 3 | 4, blockId: string, language: LanguageCode): Promise<PublicBlock | null>;
  submitAttempt(
    studentId: string,
    gradeNumber: 3 | 4,
    blockId: string,
    answers: SubmittedAnswer[],
    language: LanguageCode
  ): Promise<AttemptReview | null>;
  getAttempt(studentId: string, attemptId: string, language: LanguageCode): Promise<AttemptReview | null>;
}

type Database = ReturnType<typeof getDatabase>;

function asGrade(value: number): 3 | 4 | null {
  return value === 3 || value === 4 ? value : null;
}

function textFor(rows: { language: string; text: string }[], language: LanguageCode): string {
  return rows.find((row) => row.language === language)?.text
    ?? rows.find((row) => row.language === "uz")?.text
    ?? rows[0]?.text
    ?? "";
}

function blockNumber(blocks: { id: string }[], blockId: string): number {
  const index = blocks.findIndex((block) => block.id === blockId);
  return index < 0 ? 1 : index + 1;
}

async function loadBlock(
  database: Database,
  blockId: string,
  language: LanguageCode,
  gradeNumber: 3 | 4 | null
): Promise<LoadedBlock | null> {
  const headerRows = await database
    .select({
      id: practiceBlocks.id,
      topicId: topics.id,
      gradeNumber: grades.number
    })
    .from(practiceBlocks)
    .innerJoin(topics, eq(practiceBlocks.topicId, topics.id))
    .innerJoin(gradeSubjects, eq(topics.gradeSubjectId, gradeSubjects.id))
    .innerJoin(grades, eq(gradeSubjects.gradeId, grades.id))
    .where(and(eq(practiceBlocks.id, blockId), eq(practiceBlocks.isActive, true), eq(topics.isActive, true)))
    .limit(1);
  const header = headerRows[0];
  const grade = header ? asGrade(header.gradeNumber) : null;
  if (!header || !grade || (gradeNumber !== null && grade !== gradeNumber)) return null;

  const siblings = await database
    .select({ id: practiceBlocks.id })
    .from(practiceBlocks)
    .where(and(eq(practiceBlocks.topicId, header.topicId), eq(practiceBlocks.isActive, true)))
    .orderBy(asc(practiceBlocks.sortOrder), asc(practiceBlocks.id));
  const titleRows = await database
    .select({ language: topicTranslations.language, text: topicTranslations.title })
    .from(topicTranslations)
    .where(eq(topicTranslations.topicId, header.topicId));
  const questionRows = await database
    .select({ id: practiceQuestions.id })
    .from(practiceQuestions)
    .where(eq(practiceQuestions.blockId, header.id))
    .orderBy(asc(practiceQuestions.sortOrder), asc(practiceQuestions.id));
  const questionIds = questionRows.map((question) => question.id);
  const promptRows = questionIds.length
    ? await database
      .select({
        questionId: practiceQuestionTranslations.questionId,
        language: practiceQuestionTranslations.language,
        prompt: practiceQuestionTranslations.prompt
      })
      .from(practiceQuestionTranslations)
      .where(inArray(practiceQuestionTranslations.questionId, questionIds))
    : [];
  const choiceRows = questionIds.length
    ? await database
      .select({
        id: practiceChoices.id,
        questionId: practiceChoices.questionId,
        isCorrect: practiceChoices.isCorrect
      })
      .from(practiceChoices)
      .where(inArray(practiceChoices.questionId, questionIds))
      .orderBy(asc(practiceChoices.sortOrder), asc(practiceChoices.id))
    : [];
  const choiceIds = choiceRows.map((choice) => choice.id);
  const choiceTextRows = choiceIds.length
    ? await database
      .select({
        choiceId: practiceChoiceTranslations.choiceId,
        language: practiceChoiceTranslations.language,
        text: practiceChoiceTranslations.text
      })
      .from(practiceChoiceTranslations)
      .where(inArray(practiceChoiceTranslations.choiceId, choiceIds))
    : [];

  return {
    id: header.id,
    topicId: header.topicId,
    topicTitle: textFor(titleRows, language),
    blockNumber: blockNumber(siblings, header.id),
    questions: questionRows.map((question) => ({
      id: question.id,
      prompt: textFor(
        promptRows
          .filter((row) => row.questionId === question.id)
          .map((row) => ({ language: row.language, text: row.prompt })),
        language
      ),
      choices: choiceRows
        .filter((choice) => choice.questionId === question.id)
        .map((choice) => ({
          id: choice.id,
          isCorrect: choice.isCorrect,
          text: textFor(
            choiceTextRows
              .filter((row) => row.choiceId === choice.id)
              .map((row) => ({ language: row.language, text: row.text })),
            language
          )
        }))
    }))
  };
}

export const databasePracticeRepository: PracticeRepository = {
  async getOwnedStudent(parentId, studentId) {
    const rows = await getDatabase()
      .select({ id: students.id, gradeNumber: grades.number })
      .from(students)
      .innerJoin(grades, eq(students.gradeId, grades.id))
      .where(and(eq(students.id, studentId), eq(students.parentId, parentId), eq(students.status, "active")))
      .limit(1);
    const row = rows[0];
    const gradeNumber = row ? asGrade(row.gradeNumber) : null;
    if (!row || !gradeNumber) return null;
    return { id: row.id, gradeNumber };
  },

  async listPractice(studentId, gradeNumber, language) {
    const database = getDatabase();
    const topicRows = await database
      .select({ id: topics.id, slug: topics.slug, sortOrder: topics.sortOrder })
      .from(topics)
      .innerJoin(gradeSubjects, eq(topics.gradeSubjectId, gradeSubjects.id))
      .innerJoin(grades, eq(gradeSubjects.gradeId, grades.id))
      .innerJoin(subjects, eq(gradeSubjects.subjectId, subjects.id))
      .where(and(eq(grades.number, gradeNumber), eq(subjects.code, "mathematics"), eq(topics.isActive, true)))
      .orderBy(asc(topics.sortOrder), asc(topics.slug));
    const listedTopicIds = topicRows.map((topic) => topic.id);
    const blockRows = listedTopicIds.length
      ? await database
        .select({ id: practiceBlocks.id, topicId: practiceBlocks.topicId })
        .from(practiceBlocks)
        .where(and(inArray(practiceBlocks.topicId, listedTopicIds), eq(practiceBlocks.isActive, true)))
        .orderBy(asc(practiceBlocks.sortOrder), asc(practiceBlocks.id))
      : [];
    const blockIds = blockRows.map((block) => block.id);
    const countRows = blockIds.length
      ? await database
        .select({ blockId: practiceQuestions.blockId, total: count() })
        .from(practiceQuestions)
        .where(inArray(practiceQuestions.blockId, blockIds))
        .groupBy(practiceQuestions.blockId)
      : [];
    const attemptRows = await database
      .select({
        id: practiceAttempts.id,
        blockId: practiceAttempts.blockId,
        topicId: practiceBlocks.topicId,
        correctCount: practiceAttempts.correctCount,
        totalCount: practiceAttempts.totalCount,
        percent: practiceAttempts.percent,
        createdAt: practiceAttempts.createdAt
      })
      .from(practiceAttempts)
      .innerJoin(practiceBlocks, eq(practiceAttempts.blockId, practiceBlocks.id))
      .where(eq(practiceAttempts.studentId, studentId))
      .orderBy(desc(practiceAttempts.createdAt));
    const attemptTopicIds = [...new Set(attemptRows.map((row) => row.topicId))];
    const numberingRows = attemptTopicIds.length
      ? await database
        .select({ id: practiceBlocks.id, topicId: practiceBlocks.topicId })
        .from(practiceBlocks)
        .where(inArray(practiceBlocks.topicId, attemptTopicIds))
        .orderBy(asc(practiceBlocks.sortOrder), asc(practiceBlocks.id))
      : [];
    const translationIds = [...new Set([...listedTopicIds, ...attemptTopicIds])];
    const titleRows = translationIds.length
      ? await database
        .select({
          topicId: topicTranslations.topicId,
          language: topicTranslations.language,
          text: topicTranslations.title
        })
        .from(topicTranslations)
        .where(inArray(topicTranslations.topicId, translationIds))
      : [];
    const titleOf = (topicId: string) => textFor(
      titleRows.filter((row) => row.topicId === topicId).map((row) => ({ language: row.language, text: row.text })),
      language
    );

    return {
      topics: topicRows.map((topic) => ({
        id: topic.id,
        slug: topic.slug,
        title: titleOf(topic.id),
        blocks: blockRows.filter((block) => block.topicId === topic.id).map((block, index) => {
          const scores = attemptRows.filter((row) => row.blockId === block.id).map((row) => row.percent);
          const questionCount = Number(countRows.find((row) => row.blockId === block.id)?.total ?? 0);
          return {
            id: block.id,
            number: index + 1,
            questionCount,
            completed: scores.length > 0,
            bestPercent: scores.length ? Math.max(...scores) : null
          };
        })
      })),
      attempts: attemptRows.map((row) => ({
        id: row.id,
        topicId: row.topicId,
        topicTitle: titleOf(row.topicId),
        blockId: row.blockId,
        blockNumber: blockNumber(numberingRows.filter((block) => block.topicId === row.topicId), row.blockId),
        correct: row.correctCount,
        total: row.totalCount,
        percent: row.percent,
        createdAt: row.createdAt.toISOString()
      }))
    };
  },

  async getBlock(gradeNumber, blockId, language) {
    const block = await loadBlock(getDatabase(), blockId, language, gradeNumber);
    return block ? publicBlock(block) : null;
  },

  async submitAttempt(studentId, gradeNumber, blockId, answers, language) {
    const database = getDatabase();
    const block = await loadBlock(database, blockId, language, gradeNumber);
    if (!block || block.questions.length === 0) return null;
    const scored = scoreAnswers(block.questions.map((question) => ({
      questionId: question.id,
      correctChoiceId: question.choices.find((choice) => choice.isCorrect)?.id ?? "",
      choiceIds: question.choices.map((choice) => choice.id)
    })), answers);
    const attemptId = crypto.randomUUID();
    const createdAt = await database.transaction(async (tx) => {
      const created = await tx.insert(practiceAttempts).values({
        id: attemptId,
        studentId,
        blockId,
        correctCount: scored.correct,
        totalCount: scored.total,
        percent: scored.percent
      }).returning({ createdAt: practiceAttempts.createdAt });
      if (scored.graded.length > 0) {
        await tx.insert(practiceAttemptAnswers).values(scored.graded.map((item) => ({
          attemptId,
          questionId: item.questionId,
          choiceId: item.selectedChoiceId,
          isCorrect: item.isCorrect
        })));
      }
      return created[0]?.createdAt ?? new Date();
    });
    return buildReview(block, {
      id: attemptId,
      correct: scored.correct,
      total: scored.total,
      percent: scored.percent,
      createdAt: createdAt.toISOString()
    }, new Map(scored.graded.map((item) => [item.questionId, {
      choiceId: item.selectedChoiceId,
      isCorrect: item.isCorrect
    }])));
  },

  async getAttempt(studentId, attemptId, language) {
    const database = getDatabase();
    const rows = await database
      .select()
      .from(practiceAttempts)
      .where(and(eq(practiceAttempts.id, attemptId), eq(practiceAttempts.studentId, studentId)))
      .limit(1);
    const attempt = rows[0];
    if (!attempt) return null;
    const block = await loadBlock(database, attempt.blockId, language, null);
    if (!block) return null;
    const answers = await database
      .select({
        questionId: practiceAttemptAnswers.questionId,
        choiceId: practiceAttemptAnswers.choiceId,
        isCorrect: practiceAttemptAnswers.isCorrect
      })
      .from(practiceAttemptAnswers)
      .where(eq(practiceAttemptAnswers.attemptId, attempt.id));
    return buildReview(block, {
      id: attempt.id,
      correct: attempt.correctCount,
      total: attempt.totalCount,
      percent: attempt.percent,
      createdAt: attempt.createdAt.toISOString()
    }, new Map(answers.map((answer) => [answer.questionId, {
      choiceId: answer.choiceId,
      isCorrect: answer.isCorrect
    }])));
  }
};
