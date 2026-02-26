import { AiScheduleItem } from "./ai-schedule-item.model";

export interface AIDetectionStatus {
  drawingUrl: string;
  categories: string[];
  scheduleItems?: AiScheduleItem[];
}
