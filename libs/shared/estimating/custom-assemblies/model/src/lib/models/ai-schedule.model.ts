import { Designation } from './designation.model';

export interface AISchedule {
  id: string;
  drawingId: string;
  designations: Designation[]
  scheduleName: string;
}
