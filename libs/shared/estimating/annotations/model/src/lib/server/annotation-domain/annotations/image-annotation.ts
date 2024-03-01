import { AnnotationGroupType } from '../enums/annotation-group-type';
import { AnnotationType } from '../enums/annotation-type';
import { CommonAnnotationProps } from './common-annotation-props';

export type ImageAnnotation = CommonAnnotationProps & {
  groupType: AnnotationGroupType.image;
  type: AnnotationType.connectImage;
  connectFileId: string;
};
