import { TakeoffAnnotation } from './annotation-domain/annotation';

export interface Measurement {
  annotationDescription: string;
  area: number;
  count: number;
  drawingIds: string[];
  groupType: TakeoffAnnotation['groupType'];
  id: string;
  isLinked: boolean;
  itemDescription: string;
  layerId: string;
  length: number;
  userName: string;
}
