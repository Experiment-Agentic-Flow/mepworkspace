import { PressureClass } from "./pressure-class.model";

export interface Standard {
  standardId: string;
  name: string;
  pressureClasses: PressureClass[];
  projectId?: string;
}
