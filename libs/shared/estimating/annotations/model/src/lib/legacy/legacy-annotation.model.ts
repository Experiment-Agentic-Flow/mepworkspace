import { CircleStyle } from '../server/annotation-domain/enums/circle-style';

export interface AnnotationPropertiesToUpdate {
  selectedAnnotationIds?: string[];
  baseStroke?: string;
  baseVertexStroke?: string;
  baseFill?: string;
  baseStrokeDashArray?: number[];
  strokeWidth?: number;
  styleId?: string;
  pointText?: string;
  pointTextColor?: string;
  pointTextBackground?: string;
  circleStyle?: CircleStyle;
  opacity?: number;
  symbolPointId?: string;
  radius?: number;
  angle?: number;
  customDescription?: any;
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
}
