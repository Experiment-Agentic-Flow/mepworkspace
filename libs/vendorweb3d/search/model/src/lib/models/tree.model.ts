export interface TreeNode {
  name: string;
  path?: string;
  manufProductLine?: number;
  folders?: TreeNode[];
}

export interface TreeViewNode {
  schedulePath: string;
  parentId: string;
  id: string;
  text: string;
  hasItems: boolean;
  manufProductLine?: number;
}

export interface ParentNode {
  itemData: TreeViewNode;
}
