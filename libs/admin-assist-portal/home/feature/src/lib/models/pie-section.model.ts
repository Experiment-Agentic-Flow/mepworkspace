import { PieColorEnum } from "./pie-color.enum";

export interface PieSection {
  label: string;
  value: string;
  color: PieColorEnum;
  percentage: number;
}