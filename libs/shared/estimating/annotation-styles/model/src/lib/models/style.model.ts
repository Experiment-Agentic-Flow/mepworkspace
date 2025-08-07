import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { LinePatternType } from './linePattern-type';

export interface Style {
  id: string;
  jobId?: string;
  name: string;
  pointStyle: string;
  strokeWidth: number;
  highlighterWidth: number;
  linePattern: LinePatternType;
  pointSize: number;
  lineColor: string;
  highlighterColor: string;
  pointText?: string;
  annotationDescription?: string;
  transparency: number;
  pointColor: string;
  fillColor: string;
  opacity?: number;
  symbolPointId?: string;
  industries?: Industry[];
  sourceId?: string;
}
