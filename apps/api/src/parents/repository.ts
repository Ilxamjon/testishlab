import { and, asc, eq } from "drizzle-orm";
import {
  getDatabase,
  grades,
  gradeSubjects,
  parents,
  students,
  subjects
} from "@testishlab/database";
import type { LanguageCode } from "@testishlab/shared";

export type ParentRecord = {
  id: string;
  phoneNumber: string | null;
  preferredLanguage: LanguageCode;
  status: "active" | "blocked";
  phoneVerifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type StudentRecord = {
  id: string;
  fullName: string;
  gradeId: number;
  gradeNumber: number;
  preferredLanguage: LanguageCode;
  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
};

export type GradeRecord = { id: number; number: number; title: string };
export type SubjectRecord = { id: number; code: string; name: string };

export type StudentInput = {
  fullName: string;
  grade: 3 | 4;
  language: LanguageCode;
};

export interface ParentStudentRepository {
  getParent(parentId: string): Promise<ParentRecord | null>;
  updateParentLanguage(parentId: string, language: LanguageCode): Promise<ParentRecord | null>;
  listStudents(parentId: string): Promise<StudentRecord[]>;
  createStudent(parentId: string, input: StudentInput): Promise<StudentRecord | null>;
  updateStudent(parentId: string, studentId: string, input: StudentInput): Promise<StudentRecord | null>;
  deactivateStudent(parentId: string, studentId: string): Promise<boolean>;
  listGrades(): Promise<GradeRecord[]>;
  listSubjects(gradeNumber?: number): Promise<SubjectRecord[]>;
}

export const databaseParentStudentRepository: ParentStudentRepository = {
  async getParent(parentId) {
    const rows = await getDatabase().select().from(parents).where(eq(parents.id, parentId)).limit(1);
    return rows[0] ?? null;
  },

  async updateParentLanguage(parentId, language) {
    const rows = await getDatabase()
      .update(parents)
      .set({ preferredLanguage: language, updatedAt: new Date() })
      .where(eq(parents.id, parentId))
      .returning();
    return rows[0] ?? null;
  },

  async listStudents(parentId) {
    return getDatabase()
      .select({
        id: students.id,
        fullName: students.fullName,
        gradeId: students.gradeId,
        gradeNumber: grades.number,
        preferredLanguage: students.preferredLanguage,
        status: students.status,
        createdAt: students.createdAt,
        updatedAt: students.updatedAt
      })
      .from(students)
      .innerJoin(grades, eq(students.gradeId, grades.id))
      .where(and(eq(students.parentId, parentId), eq(students.status, "active")))
      .orderBy(asc(students.createdAt));
  },

  async createStudent(parentId, input) {
    const gradeRows = await getDatabase()
      .select({ id: grades.id, number: grades.number })
      .from(grades)
      .where(and(eq(grades.number, input.grade), eq(grades.isActive, true)))
      .limit(1);
    const grade = gradeRows[0];
    if (!grade) return null;

    const rows = await getDatabase()
      .insert(students)
      .values({
        parentId,
        fullName: input.fullName,
        gradeId: grade.id,
        preferredLanguage: input.language
      })
      .returning();
    const student = rows[0];
    if (!student) return null;
    return {
      id: student.id,
      fullName: student.fullName,
      gradeId: student.gradeId,
      gradeNumber: grade.number,
      preferredLanguage: student.preferredLanguage,
      status: student.status,
      createdAt: student.createdAt,
      updatedAt: student.updatedAt
    };
  },

  async updateStudent(parentId, studentId, input) {
    const gradeRows = await getDatabase()
      .select({ id: grades.id, number: grades.number })
      .from(grades)
      .where(and(eq(grades.number, input.grade), eq(grades.isActive, true)))
      .limit(1);
    const grade = gradeRows[0];
    if (!grade) return null;

    const rows = await getDatabase()
      .update(students)
      .set({
        fullName: input.fullName,
        gradeId: grade.id,
        preferredLanguage: input.language,
        updatedAt: new Date()
      })
      .where(and(
        eq(students.id, studentId),
        eq(students.parentId, parentId),
        eq(students.status, "active")
      ))
      .returning();
    const student = rows[0];
    if (!student) return null;
    return {
      id: student.id,
      fullName: student.fullName,
      gradeId: student.gradeId,
      gradeNumber: grade.number,
      preferredLanguage: student.preferredLanguage,
      status: student.status,
      createdAt: student.createdAt,
      updatedAt: student.updatedAt
    };
  },

  async deactivateStudent(parentId, studentId) {
    const rows = await getDatabase()
      .update(students)
      .set({ status: "inactive", updatedAt: new Date() })
      .where(and(
        eq(students.id, studentId),
        eq(students.parentId, parentId),
        eq(students.status, "active")
      ))
      .returning({ id: students.id });
    return rows.length === 1;
  },

  async listGrades() {
    return getDatabase()
      .select({ id: grades.id, number: grades.number, title: grades.title })
      .from(grades)
      .where(eq(grades.isActive, true))
      .orderBy(asc(grades.number));
  },

  async listSubjects(gradeNumber) {
    const query = getDatabase()
      .selectDistinct({ id: subjects.id, code: subjects.code, name: subjects.name })
      .from(subjects)
      .innerJoin(gradeSubjects, eq(gradeSubjects.subjectId, subjects.id))
      .innerJoin(grades, eq(gradeSubjects.gradeId, grades.id))
      .where(eq(subjects.isActive, true));
    if (gradeNumber === undefined) return query.orderBy(asc(subjects.name));
    return getDatabase()
      .selectDistinct({ id: subjects.id, code: subjects.code, name: subjects.name })
      .from(subjects)
      .innerJoin(gradeSubjects, eq(gradeSubjects.subjectId, subjects.id))
      .innerJoin(grades, eq(gradeSubjects.gradeId, grades.id))
      .where(and(eq(subjects.isActive, true), eq(grades.number, gradeNumber)))
      .orderBy(asc(subjects.name));
  }
};
