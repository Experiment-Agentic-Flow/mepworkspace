import { TakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';

/**
 * @remarks See server side definition of Measurement here: https://bitbucket.trimble.tools/projects/MP/repos/annotationservice/browse/src/AnnotationService/Models/Measurement/MeasurementView.cs
 */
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
  workspaceNames: string[];
}

/**
 * Describes changes for a measurement.
 * Intended to be processed according to RFC 7386 https://datatracker.ietf.org/doc/html/rfc7386
 *
 * @remarks See server definition of `MeasurementUpdatePropertySet` for patchable properties: https://bitbucket.trimble.tools/projects/MP/repos/annotationservice/browse/src/AnnotationService/Models/Measurement/MeasurementUpdatePropertySet.cs
 */
export type MeasurementPatch = {
  layerId?: Measurement['layerId'];
  annotationDescription?: Measurement['annotationDescription'];
};
