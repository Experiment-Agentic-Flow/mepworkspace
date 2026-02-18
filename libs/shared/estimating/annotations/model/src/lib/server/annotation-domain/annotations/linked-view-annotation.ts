import { CommonAnnotationGroupProps, CommonMaybeInWorkspaceGroupProps } from '../annotation-group';
import { AnnotationGroupType } from '../enums/annotation-group-type';
import { AnnotationType } from '../enums/annotation-type';
import { CommonAnnotationProps } from './common-annotation-props';

export type LinkedViewAnnotation = CommonAnnotationProps & {
  type: AnnotationType.linkedView;
  groupType: AnnotationGroupType.linkedView;
  radius: number;
  linkedView: LinkedView;
};

export type LinkedView = {
  linkedViewPartnerDrawingId: string;
  linkedViewPartnerGroupId: string;
  viewport: LinkedViewTransformMatrix;
  linkedViewUseRadius: boolean;
};

/**
 * The transformation matrix is described by:
 * * a c tx
 * * b d ty
 * * 0 0 1
 */
export interface LinkedViewTransformMatrix {
  /** (m11) Horizontal scaling. A value of 1 results in no scaling. */
  a: number;
  /** (m12) Vertical skewing. */
  b: number;
  /** (m21) Horizontal skewing. */
  c: number;
  /** (m22) Vertical scaling. A value of 1 results in no scaling. */
  d: number;
  /** (dx) (e) Horizontal translation (moving). */
  tx: number;
  /** (dy) (f) Vertical translation (moving). */
  ty: number;
}

export type LinkedViewAnnotationGroup = CommonAnnotationGroupProps<LinkedViewAnnotation> &
  CommonMaybeInWorkspaceGroupProps;
