import { Schedule } from './schedule.model';

export interface TreeNode {
  name: string;
  folders: TreeNode[];
  schedules: Schedule[] | null;
}

export interface TreeViewNode {
  schedules: Schedule[] | null;
  scheduleId: string;
  parentId: string;
  id: string;
  text: string;
  hasItems: boolean;
}
