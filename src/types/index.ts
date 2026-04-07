export type ProjectMethodology = 'Waterfall' | 'Agile Scrum' | 'Kanban' | 'Hybrid';
export type ProjectStatus = 'Draft' | 'Planning' | 'In Delivery' | 'On Hold' | 'Completed' | 'Cancelled';
export type ProjectHealth = 'Green' | 'Amber' | 'Red';

export interface Project {
  id: string;
  code: string;
  name: string;
  description: string;
  methodology: ProjectMethodology;
  lifecycleStage: string;
  status: ProjectStatus;
  health: ProjectHealth;
  sponsor: string;
  projectManager: string;
  programmeId?: string;
  portfolioId?: string;
  plannedStart: string;
  plannedFinish: string;
  forecastFinish?: string;
  baselineFinish?: string;
  actualStart?: string;
  actualFinish?: string;
  budgetBaseline: number;
  budgetForecast: number;
  actualCost: number;
  percentComplete: number;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  alignmentScore?: number;
  valueScore?: number;
  riskScore?: number;
  confidenceScore?: number;
  objectives: string[];
  outcomes: string[];
  scopeSummary: string;
  updatedAt?: string;
}

export type WorkItemType = 'Epic' | 'Feature' | 'Story' | 'Task' | 'Bug' | 'Milestone';
export type WorkItemStatus = 'To Do' | 'Ready' | 'In Progress' | 'Review' | 'Blocked' | 'Done';

export interface WorkItem {
  id: string;
  projectId: string;
  parentId?: string;
  type: WorkItemType;
  title: string;
  description: string;
  status: WorkItemStatus;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  boardColumn: string;
  assigneeId?: string;
  reporter?: string;
  dueDate?: string;
  startDate?: string;
  plannedFinish?: string;
  forecastFinish?: string;
  estimateHours?: number;
  remainingHours?: number;
  actualHours?: number;
  storyPoints?: number;
  sprintId?: string;
  releaseId?: string;
  tags: string[];
  blocked: boolean;
  blockedReason?: string;
  dependencyIds: string[];
  acceptanceCriteria?: string;
  commentsCount: number;
}

export interface Resource {
  id: string;
  name: string;
  role: string;
  team: string;
  skills: string[];
  location: string;
  weeklyCapacityHours: number;
  allocationMode: 'Hours' | 'Percentage';
  utilisationTarget: number;
  costRate: number;
  availabilityStatus: 'Available' | 'Partial' | 'Unavailable';
}

export type RaidType = 'Risk' | 'Issue' | 'Action' | 'Decision';
export type RaidSeverity = 'Low' | 'Medium' | 'High' | 'Critical';

export interface RaidItem {
  id: string;
  projectId: string;
  type: RaidType;
  title: string;
  description: string;
  severity: RaidSeverity;
  likelihood?: 'Low' | 'Medium' | 'High';
  impact: RaidSeverity;
  owner: string;
  dueDate?: string;
  mitigation?: string;
  status: 'Open' | 'In Progress' | 'Closed' | 'Realised';
  relatedItemIds: string[];
}

export interface IntakeItem {
  id: string;
  title: string;
  description: string;
  sponsor: string;
  valueScore: number;
  urgencyScore: number;
  complexityScore: number;
  alignmentScore: number;
  resourceDemandScore: number;
  weightedPriorityResult: number;
  recommendedRank: number;
  status: 'Draft' | 'Under Review' | 'Approved' | 'Rejected';
}

export interface Programme {
  id: string;
  name: string;
  description: string;
  sponsor: string;
  programmeManager: string;
  status: 'Active' | 'On Hold' | 'Completed';
  health: ProjectHealth;
  budgetBaseline: number;
  budgetForecast: number;
  actualCost: number;
}

export interface Portfolio {
  id: string;
  name: string;
  description: string;
  owner: string;
  status: 'Active' | 'Draft' | 'Archived';
  budgetBaseline: number;
  budgetForecast: number;
  actualCost: number;
}

export interface Comment {
  id: string;
  itemId: string; // Can be Project ID or WorkItem ID
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface ChangeRequest {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: 'Draft' | 'Pending' | 'Approved' | 'Rejected' | 'Implemented';
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  impact: string;
  requestedBy: string;
  requestedDate: string;
  approvedBy?: string;
  approvedDate?: string;
}

export interface Sprint {
  id: string;
  projectId: string;
  name: string;
  startDate: string;
  endDate: string;
  status: 'Planned' | 'Active' | 'Completed';
  goal?: string;
}

export interface AppData {
  projects: Project[];
  workItems: WorkItem[];
  resources: Resource[];
  raidItems: RaidItem[];
  intakeItems: IntakeItem[];
  programmes: Programme[];
  portfolios: Portfolio[];
  sprints: Sprint[];
  comments: Comment[];
  changeRequests: ChangeRequest[];
  settings?: {
    density: 'compact' | 'comfortable' | 'spacious';
    currency: string;
    weekStart: string;
    effortUnit: 'hours' | 'days';
    isDark: boolean;
  };
}
