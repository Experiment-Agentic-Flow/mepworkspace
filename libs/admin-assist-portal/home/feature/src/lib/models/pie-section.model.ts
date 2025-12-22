import { PieColorEnum } from "./pie-color.enum";

export interface PieSection {
  label: string;
  value: number;
  color: PieColorEnum;
  percentage: number;
  id: string;
}
