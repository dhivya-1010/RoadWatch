export interface User {
  id: string;
  name: string;
  email: string;
  role: "Citizen" | "Admin";
  createdAt: string;
}

export interface TimelineEvent {
  status: "Submitted" | "Under Review" | "Repair In Progress" | "Completed";
  timestamp: string;
  note: string;
}

export interface RoadIssue {
  id: string;
  title: string;
  description: string;
  image: string;
  latitude: number;
  longitude: number;
  severity: "low" | "medium" | "critical";
  category: "Pothole" | "Crack" | "Waterlogging" | "Broken streetlight" | "Construction damage";
  status: "Submitted" | "Under Review" | "Repair In Progress" | "Completed";
  createdBy: string;
  createdById: string;
  createdAt: string;
  upvotes: number;
  district: string;
  roadName: string;
  upvotedBy: string[];
  assignedTo?: string;
  estimatedCompletionDate?: string;
  timeline: TimelineEvent[];
}

export interface IssueComment {
  id: string;
  issueId: string;
  userId: string;
  userName: string;
  comment: string;
  createdAt: string;
}

export interface RoadSpending {
  id: string;
  roadName: string;
  allocatedBudget: number;
  spentAmount: number;
  contractor: string;
  deadline: string;
  completionPercent: number;
}

export interface DashboardSummary {
  total: number;
  resolved: number;
  pending: number;
  repairProgress: number;
  resolutionRate: number;
  totalBudget: number;
  totalSpent: number;
  averageBudgetUsage: number;
}

export interface DistrictChartItem {
  name: string;
  total: number;
  resolved: number;
  resolutionRate: number;
}

export interface HotspotChartItem {
  name: string;
  count: number;
}

export interface CategoryChartItem {
  name: string;
  count: number;
}

export interface AnalyticsData {
  summary: DashboardSummary;
  districts: DistrictChartItem[];
  hotspots: HotspotChartItem[];
  categories: CategoryChartItem[];
}

export interface NotificationBroadcast {
  id: string;
  title: string;
  message: string;
  type: "success" | "warning" | "info" | "error";
  timestamp: string;
}

export interface AIDetectionResponse {
  damageDetected: boolean;
  damageType: "Pothole" | "Crack" | "Waterlogging" | "Broken streetlight" | "Construction damage" | "None";
  confidence: number;
  severityScore: number;
  severity: "low" | "medium" | "critical";
  boundingBoxes: Array<{
    xMin: number;
    yMin: number;
    xMax: number;
    yMax: number;
    label: string;
  }>;
  summary: string;
}
