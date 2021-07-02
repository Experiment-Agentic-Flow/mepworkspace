export interface WbsNode {
  id: string;
  nodeName: string;
  treeId: string;
  forestId: string;
  deleted?: boolean;
  isDefaultNodeCopy?: boolean;
}
