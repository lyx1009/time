export enum Status {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
  BLOCKED = 'BLOCKED'
}

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

export enum ViewMode {
  TIMELINE = 'TIMELINE',
  KANBAN = 'KANBAN',
  LIST = 'LIST'
}

export interface Project {
  id: string;
  name: string;
  color: string;
  description?: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: Status;
  priority: Priority;
  startDate: string; // ISO Date string YYYY-MM-DD
  endDate: string;   // ISO Date string YYYY-MM-DD
  assignee?: string;
}

export interface AIPlanResponse {
  projectName: string;
  tasks: {
    title: string;
    description: string;
    durationDays: number;
    priority: string;
  }[];
}