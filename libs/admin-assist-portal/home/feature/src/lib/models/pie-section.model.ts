import { PieColor } from "./pie-color.enum";

export interface PieSection {
  label: string;
  value: number;
  color: PieColor;
  percentage: number;
}