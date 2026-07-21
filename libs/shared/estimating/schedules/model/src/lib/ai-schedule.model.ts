import { Designation } from './designation.model';
import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';

export interface AISchedule {
  id: string;
  drawingId: string;
  designations: Designation[];
  name: string;
  category?: ScheduleCategory;
  status?: AIScheduleStatus;
  listCategories?: string[];
}

export enum AIScheduleStatus {
  success = 'success',
  failure = 'failure',
}
