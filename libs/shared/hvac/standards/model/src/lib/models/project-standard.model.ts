import { PressureClass } from "./pressure-class.model";

export interface ProjectStandard {
  standardId: string;
  name: string;
  pressureClasses: PressureClass[];
  projectId?: string;
}
