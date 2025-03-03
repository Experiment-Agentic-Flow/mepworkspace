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

export interface ParentNode {
  itemData: TreeViewNode;
}