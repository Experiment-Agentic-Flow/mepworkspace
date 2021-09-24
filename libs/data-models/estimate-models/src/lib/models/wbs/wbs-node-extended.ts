import { WbsNode } from './wbs-node';

export interface WbsNodeExtended extends WbsNode {
  treeName: string;
  color: string;
  isSelected: boolean;
}
