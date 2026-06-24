import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { LinePatternType } from './linePattern-type';

/**
 * Server-side model: https://bitbucket.trimble.tools/projects/MP/repos/annotationservice/browse/src/AnnotationService/Models/Styles/StyleView.cs
 */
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
  symbolPointId?: string;
  industries?: Industry[];
  sourceId?: string;
}

export const DEFAULT_STYLE_ID = 'default';
export const DEFAULT_STYLE_NAME = 'Default';
