import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { AutocountAICategory } from './autocount-ai-category';
import { BoundingBox } from './bounding-box.model';

export interface CreateAISymbolsRequest {
  className: string;
  category: AutocountAICategory | ScheduleCategory;
  drawingUrl: string;
  bBoxes: BoundingBox[];
}
