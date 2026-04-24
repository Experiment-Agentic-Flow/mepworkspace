import { MiscFabricGroupType } from '../fabric.group-type';

export type FabricSearchHighlight = fabric.Rect & {
  groupType: MiscFabricGroupType.ocrSearchHighlight;
};
