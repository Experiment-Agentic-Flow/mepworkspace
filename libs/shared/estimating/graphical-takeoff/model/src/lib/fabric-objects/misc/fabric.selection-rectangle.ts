import { MiscFabricGroupType } from "../fabric.group-type";

export type FabricSelectionRectangle = fabric.Rect & {
  groupType: MiscFabricGroupType.selectionRectangle;
  groupId: string;
  id: string;
  type: 'rect';
};

