import { PressureClass } from './pressure-class.model';

export interface UiStandard {
  id: string;
  name: string;
  projectId?: string;
  pressureClasses: PressureClass[];
}
