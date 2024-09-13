import { Schedule } from './schedule.model';

export interface TreeNode {
  name: string;
  folders: TreeNode[];
  schedules: Schedule[] | null;
}

export interface TreeViewNode {
  schedules: Schedule[] | null;
  parentId: string;
  id: string;
  text: string;
  hasItems: boolean;
}
