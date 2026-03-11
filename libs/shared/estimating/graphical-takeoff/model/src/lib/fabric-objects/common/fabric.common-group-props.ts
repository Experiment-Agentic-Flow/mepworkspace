import { Annotation, AnnotationGroupOf } from '@hcworkspace/shared/estimating/annotations/model';

/**
 * Properties of an annotation that are included in a fabric annotation, including those from the group level.
 */
export type FabricAnnotationProperties<TAnnotation extends Annotation> = TAnnotation &
  Omit<
    AnnotationGroupOf<TAnnotation>,
    // exclude `id` - individual annotations have `groupId`
    // exclude `user` - we include `userId` and `userName` instead
    // exclude `estimateLineItemId` - individual annotations have `takeoffId`
    'id' | 'annotations' | 'user' | 'estimateLineItemId'
  > & { userId?: string; userName?: string };
