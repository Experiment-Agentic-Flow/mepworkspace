import { TreeNode, ParentNode } from '../models/tree.model';

export const MOCK_TREE_DATA_RESPONSE: TreeNode[] = [
  {
    folders: [
      {
        folders: [
          {
            folders: [],
            name: 'Stainless Steel',
          },
        ],
        name: 'SS Pressure Transmitter Thrd',
      },
    ],
    name: 'ABB',
  },
];

export const MOCK_PARENT_NODE: ParentNode = {
  itemData: {
    parentId: null,
    id: '0',
    text: 'Node 1',
    hasItems: false,
    schedulePath: '/path/to/schedule',
  },
};
