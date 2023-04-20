import { PressureClass } from "./pressure-class.model";

export interface Standard {
  standardId: string;
  name: string;
  metalId: string;
  metalName: string;
  pressureClasses: PressureClass[];
}
