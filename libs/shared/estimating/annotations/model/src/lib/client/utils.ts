import { Annotation } from '../server/annotation-domain/annotation';

type FilteredUnion<T, K extends string> = T extends { [Key in K]?: any } ? T : never;
/**
 * Utility type to filter the Annotation union to only those types that define the property given by key.
 * @example
 * type AnnotationsWithCircleStyle = AnnotationWith<'circleStyle'>;
 * // results in:
 * type AnnotationsWithCircleStyle = ManualCountTakeoffAnnotation | LengthTakeoffCircleAnnotation | AutoCountTakeoffAnnotation;
 */
export type AnnotationWith<TKey extends string> = FilteredUnion<Annotation, TKey>;

export const annotationDetailsCanvasPanelId = 'annotationDetails';
