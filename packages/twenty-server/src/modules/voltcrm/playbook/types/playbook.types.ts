export type TaskType = 'EMAIL' | 'CALL' | 'LETTER';

export type CadenceStep = {
  dayOffset: number;
  title: string;
  taskType: TaskType;
  description?: string;
};

export type PlaybookCadence = {
  name: string;
  triggerStage: string;
  steps: CadenceStep[];
};
