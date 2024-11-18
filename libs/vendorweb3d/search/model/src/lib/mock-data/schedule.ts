import { Schedule } from '../models/schedule.model';
import { TreeNode, TreeViewNode } from '../models/tree.model';

export const MOCKED_SCHEDULE: Schedule = {
  schedulePath: 'path1',
  path: 'path1/path2',
};

export const MOCKED_TREE_VIEW_NODE: TreeViewNode[] = [
  {
    schedulePath: MOCKED_SCHEDULE.schedulePath,
    parentId: '1',
    id: MOCKED_SCHEDULE.schedulePath,
    text: '',
    hasItems: true,
  },
  {
    schedulePath: MOCKED_SCHEDULE.schedulePath,
    parentId: '2',
    id: MOCKED_SCHEDULE.schedulePath,
    text: '',
    hasItems: true,
  },
];
export const MOCKED_TREE_VIEW: TreeNode[] = [
  {
    name: 'Node1',
    path: 'path1/path2',
    folders: [],
  },
  {
    name: 'Node2',
    path: 'path1/path2',
    folders: [],
  },
];
