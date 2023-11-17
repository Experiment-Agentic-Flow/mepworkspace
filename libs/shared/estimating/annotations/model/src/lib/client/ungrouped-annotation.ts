import { Annotation } from '../server/annotation-domain/annotation';
import { AnnotationGroupProps } from '../server/annotation-domain/annotation-group';

export type UngroupedAnnotation<TAnnotation extends Annotation = Annotation> = TAnnotation &
  AnnotationGroupProps & {
    userName?: string;
    userId?: string;
    path?: any[];
  };
