export interface TreeNode {
  name: string;
  folders: TreeNode[];
  schedules: Schedule[] | null;
}

export interface Schedule {
  id: string;
  name: string;
  path: string;
}

export interface MaterialSchedule {
  data: SheduleData;
}

export interface SheduleData extends Schedule {
  fittings: Fittings[];
}
export interface Fittings {
  fittingEntryId: string;
  fittingIDNumber: string;
  imageBase64: string;
  longDescription: string;
}
