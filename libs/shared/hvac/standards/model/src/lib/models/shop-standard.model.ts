import { PressureClass } from "./pressure-class.model";

export interface ShopStandard {
  id: string;
  name: string;
  pressureClasses: PressureClass[];
}
