import type {
  SERVICE_TYPES,
  BUDGET_RANGES,
  TIMELINES,
} from "@/lib/validations/service-request";

export type ServiceType = (typeof SERVICE_TYPES)[number];
export type BudgetRange = (typeof BUDGET_RANGES)[number];
export type Timeline = (typeof TIMELINES)[number];

export type RequestStatus =
  | "new"
  | "reviewing"
  | "scoping"
  | "in_progress"
  | "completed"
  | "declined";

export interface ServiceRequestRow {
  id: string;
  user_id: string;
  service: ServiceType;
  budget: BudgetRange;
  timeline: Timeline;
  company: string | null;
  project_name: string;
  details: string;
  status: RequestStatus;
  created_at: string;
}
