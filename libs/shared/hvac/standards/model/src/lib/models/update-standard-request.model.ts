import { PressureClass } from "./pressure-class.model";

export interface UpdateStandardRequest {
  name: string;
  metalId: string;
  metalName: string;
  pressureClasses: PressureClass[];
}
