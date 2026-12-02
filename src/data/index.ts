import { MODULES_1_5 } from './modules_1_5';
import { MODULES_6_10 } from './modules_6_10';
import type { CourseModule } from '../types';

export const COURSE_MODULES: CourseModule[] = [...MODULES_1_5, ...MODULES_6_10];

export function getModuleById(id: number): CourseModule | undefined {
  return COURSE_MODULES.find((m) => m.id === id);
}

export { FINAL_EXAM_BANK, PRACTICAL_TASKS } from './finalExamBank';
