import { PressureClass } from './pressure-class.model';

export interface UpdateStandard {
  name: string;
  projectId: string;
  pressureClasses: PressureClass[];
}
