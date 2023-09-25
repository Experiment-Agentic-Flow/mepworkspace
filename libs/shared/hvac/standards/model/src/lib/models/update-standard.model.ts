import { PressureClass } from "./pressure-class.model";

export interface UpdateStandardRequest {
  name: string;
  projectId: string;
  pressureClasses: PressureClass[];
}
