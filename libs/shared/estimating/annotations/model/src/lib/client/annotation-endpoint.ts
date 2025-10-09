import { EndPoint } from '../server/annotation-domain/annotations/common-annotation-props';

export type AnnotationEndpoint = EndPoint & {
  annotationId: string;
};
