import { LinePatternType } from "./linePattern-type";
import { PointStyleType } from "./pointStyle-type";

export interface Style {
  id: string;
  name: string;
  pointStyle: PointStyleType;
  strokeWidth: number;
  highlighterWidth: number,
  linePattern: LinePatternType;
  pointSize: number;
  lineColor: string,
  highlighterColor: string;
  pointText?: string;
  transparency: number;
  pointColor: string;
  fillColor: string;
}
