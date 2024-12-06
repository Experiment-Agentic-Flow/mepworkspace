export interface TreeNode {
  name: string;
  path?: string;
  folders?: TreeNode[];
}

export interface TreeViewNode {
  schedulePath: string;
  parentId: string;
  id: string;
  text: string;
  hasItems: boolean;
}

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
