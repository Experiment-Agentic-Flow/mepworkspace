import { Annotation } from './annotation';

/**
 * @remarks See server side definition of AnnotationGroup as AnnotationDomain here: https://bitbucket.trimble.tools/projects/MP/repos/annotationservice/browse/src/AnnotationService/Models/Annotation/AnnotationDomain.cs
 */
export type AnnotationGroup<TAnnotation extends Annotation = Annotation> = {
  id: string;
  annotations: TAnnotation[];
  drawingId: string;
  estimateId: string;
  estimateLineItemId: string;
  user?: AnnotationGroupUser;
} & AnnotationGroupProps;

/**
 * A subset of the properties found on an AnnotationGroup that may also be attached to an UngroupedAnnotation.
 */
export interface AnnotationGroupProps {
  customDescription?: string;
  description?: string;
  detailScaleMultiplier?: number;
  multiPageId?: string;
  subJobId?: string;
  totalIsoLength?: number;
  workspaceId?: string;
  annotationTag?: string;
}

export interface AnnotationGroupUser {
  id: string;
  name: string;
}
