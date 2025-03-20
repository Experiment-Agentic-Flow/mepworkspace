import { ManualAlignStep } from '@hcworkspace/shared/estimating/drawing-compare/model';
import { MiscFabricGroupType } from '../fabric.group-type';

export type FabricManualDrawingAlignPoint = fabric.Group & {
  name: ManualAlignStep;
  groupType: MiscFabricGroupType.manualDrawingAlign;
};
