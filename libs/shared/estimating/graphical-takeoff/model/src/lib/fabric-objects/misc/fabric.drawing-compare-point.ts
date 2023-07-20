import { ManualAlignStep } from '../../manual-align-step';
import { MiscFabricGroupType } from '../fabric.group-type';

export type FabricManualDrawingAlignPoint = fabric.Group & {
  name: ManualAlignStep;
  groupType: MiscFabricGroupType.manualDrawingAlign;
};
