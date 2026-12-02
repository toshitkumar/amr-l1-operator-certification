export interface User {
  id: string;
  full_name: string;
  email: string;
  role: 'learner' | 'admin';
  employee_id: string;
  site_name: string;
  registration_uuid: string;
  created_at: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  isSafetyCritical?: boolean;
  topicTag?: string;
}

export interface Lesson {
  id: string;
  title: string;
  durationMin: number;
  summary: string;
  steps: string[];
  keyPoints: string[];
  guidanceNote?: 'generic' | 'greyorange-verified';
}

export interface RealWorldScenario {
  title: string;
  situation: string;
  question: string;
  options: { label: string; isCorrect: boolean; feedback: string }[];
}

export interface CourseModule {
  id: number;
  code: string;
  title: string;
  shortTitle: string;
  estimatedMinutes: number;
  intro: string;
  safetyMandatory?: boolean;
  guidanceLabel: string;
  diagramType:
    | 'workflow'
    | 'hardware'
    | 'safety-zones'
    | 'operation-modes'
    | 'navigation-lidar'
    | 'fleet-arch'
    | 'charging-cycle'
    | 'escalation-l1-l2'
    | 'inspection-points'
    | 'certification-path';
  objectives: string[];
  lessons: Lesson[];
  activityTitle: string;
  activityDescription: string;
  scenario: RealWorldScenario;
  knowledgeCheck: QuizQuestion;
  quiz: QuizQuestion[];
}

export interface PracticalTask {
  id: string;
  number: number;
  title: string;
  category: string;
  isSafetyCritical: boolean;
  criteria: string;
  scenarioPrompt: string;
  steps: { id: string; text: string; isCorrect: boolean }[];
  requiredCorrectCount: number;
  explanation: string;
}

export interface ModuleProgressRecord {
  module_id: number;
  completed_lessons: string[];
  activity_completed: boolean;
  activity_score: number;
  knowledge_check_passed: boolean;
  safety_checkpoint_passed: boolean;
  module_quiz_passed: boolean;
  module_quiz_best_score: number;
  module_completed: boolean;
  learning_seconds: number;
  last_lesson_id: string;
  updated_at: string;
}

export interface LearnerSummary {
  settings: {
    course_title: string;
    course_activity_id: string;
    issuing_organization: string;
    signatory_name: string;
    signatory_title: string;
    module_pass_threshold: number;
    final_exam_pass_threshold: number;
    final_exam_max_attempts: number;
    require_safety_checkpoints: number;
  };
  overallPercent: number;
  completedModules: number;
  pendingModules: number;
  totalLearningSeconds: number;
  totalLearningMinutes: number;
  lastAccessedModule: number;
  modules: Record<number, ModuleProgressRecord>;
  moduleAttempts: any[];
  finalExam: {
    attemptsUsed: number;
    maxAttempts: number;
    attemptsRemaining: number;
    passThreshold: number;
    bestScore: number;
    passed: boolean;
    history: any[];
  };
  practical: {
    totalTasks: number;
    completedCount: number;
    allPassed: boolean;
    safetyCriticalIds: string[];
    failedSafetyTasks: string[];
    safetyGatePassed: boolean;
    tasks: Record<string, { task_id: string; passed: boolean; score: number; is_safety_critical: boolean }>;
  };
  safetyCheckpointPassed: boolean;
  eligibleForCertificate: boolean;
  certificate: CertificateRecord | null;
}

export interface CertificateRecord {
  id?: string;
  user_id?: string;
  certificate_code: string;
  learner_name: string;
  course_name: string;
  final_score: number;
  training_minutes: number;
  issuing_organization: string;
  status: 'valid' | 'revoked';
  revoke_reason?: string;
  issued_at: string;
  revoked_at?: string | null;
}
