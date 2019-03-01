import { PipingItem } from "./piping-item.model";
import { JobItem } from "./job-item.model";

export interface TakeoffSummary {
  pipingItems: PipingItem[];
  jobItems: JobItem[];
}