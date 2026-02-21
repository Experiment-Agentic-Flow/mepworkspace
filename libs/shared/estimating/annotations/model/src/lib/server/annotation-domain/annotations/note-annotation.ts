import { CommonAnnotationGroupProps, CommonMaybeInWorkspaceGroupProps } from '../annotation-group';
import { AnnotationGroupType } from '../enums/annotation-group-type';
import { AnnotationType } from '../enums/annotation-type';
import { CommonAnnotationProps } from './common-annotation-props';

export type NoteAnnotation = CommonAnnotationProps & {
  type: AnnotationType.note;
  groupType: AnnotationGroupType.note;
  baseFill: string;
  text: string;
  fontFamily: string;
  fontSize: string;
  fontWeight: string;
};

export type NoteAnnotationGroup = CommonAnnotationGroupProps<NoteAnnotation> & CommonMaybeInWorkspaceGroupProps;
