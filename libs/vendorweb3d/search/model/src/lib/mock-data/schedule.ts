import { Schedule } from '../models/schedule.model';
import { TreeNode, TreeViewNode } from '../models/tree.model';

export const MOCKED_SCHEDULE: Schedule = {
  schedulePath: '..\\path1\\path2\\path3\\path4\\path5\\path6',
  path: 'path1/path2',
  manufProductLine: 1,
};

export const MOCKED_TREE_VIEW_NODE: TreeViewNode[] = [
  {
    schedulePath: MOCKED_SCHEDULE.schedulePath,
    parentId: '1',
    id: '0',
    text: 'path1',
    hasItems: true,
    manufProductLine: MOCKED_SCHEDULE.manufProductLine,
  },
  {
    schedulePath: MOCKED_SCHEDULE.schedulePath,
    parentId: '2',
    id: '1',
    text: 'path2',
    hasItems: true,
    manufProductLine: MOCKED_SCHEDULE.manufProductLine,
  },
];
export const MOCKED_TREE_VIEW: TreeNode[] = [
  {
    name: 'Node1',
    path: 'path1/path2',
    manufProductLine: 1,
    folders: [],
  },
  {
    name: 'Node2',
    path: 'path1/path2',
    manufProductLine: 2,
    folders: [],
  },
];
