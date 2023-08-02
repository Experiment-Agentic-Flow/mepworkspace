import { MiscFabricGroupType } from "../fabric.group-type";

export const FABRIC_LEGEND_ID = 'legendId';
export const FABRIC_LEGEND_GROUP_ID = 'legendGroupId';

export type FabricLegend = fabric.Group & {
  id: typeof FABRIC_LEGEND_ID;
  groupId: typeof FABRIC_LEGEND_GROUP_ID;
  groupType: MiscFabricGroupType.legend;
  hidden: boolean;
  counted: boolean;
};
