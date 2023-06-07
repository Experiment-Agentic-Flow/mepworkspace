import { AnnotationGroupType } from '../types/annotation-group-type';
import { AnnotationType } from '../types/annotation-type';
import { CommonAnnotationProps } from './common-annotation-props';

export type NoteAnnotation = CommonAnnotationProps & {
  type: AnnotationType.note;
  groupType: AnnotationGroupType.note;
  text: string;
  fontFamily: string;
  fontSize: string;
  fontWeight: string;
};
