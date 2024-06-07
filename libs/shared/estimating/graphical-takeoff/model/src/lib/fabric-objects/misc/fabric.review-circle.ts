import { AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { MiscFabricGroupType } from '../fabric.group-type';

export type FabricReviewCircle = fabric.Circle & {
  id: number;
  searchId: string;
  groupId: string;

  type: AnnotationType.circle;
  groupType: MiscFabricGroupType.reviewCircle | MiscFabricGroupType.autocountMissedSymbol;

  top: number;
  left: number;

  baseFill: string;
  baseStroke: string;
  baseVertexStroke: string;
  vertexStroke: string;
  ordinal: number;
  version: number;

  /**
   * True if the user has selected this to be kept during the review, false otherwise.
   */
  selected: boolean;

  /**
   * True if the symbol is already drawn (no longer relevant for review selection), false otherwise.
   */
  counted: boolean;

  /**
   * Name of the symbol result (e.g. "match1").
   */
  className: string;
};
