import { IndustryType } from './industry-type';
import { LinePatternType } from './linePattern-type';

export interface Style {
  id: string;
  name: string;
  pointStyle: string;
  strokeWidth: number;
  highlighterWidth: number;
  linePattern: LinePatternType;
  pointSize: number;
  lineColor: string;
  highlighterColor: string;
  pointText?: string;
  transparency: number;
  pointColor: string;
  fillColor: string;
  opacity?: number;
  symbolPointId?: string;
  industries?: IndustryType[],//temporary set as optional property -> see styles.reducer to update the default style afterwards
}
