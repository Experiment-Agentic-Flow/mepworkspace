import { Annotation } from '../server/annotation-domain/annotation';
import { AnnotationGroupProps } from '../server/annotation-domain/annotation-group';

export type UngroupedAnnotation<TAnnotation extends Annotation = Annotation> = TAnnotation &
  AnnotationGroupProps & {
    userName?: string;
    path?: any[];
    /** TODO: is this required and used with UngroupedAnnotation or is this just something set at runtime only for fabric objects? */
    selectable: boolean;
  };
