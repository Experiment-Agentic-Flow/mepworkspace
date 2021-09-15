export interface WbsNode {
  id: string;
  nodeName: string;
  treeId: string;
  forestId: string;
  deleted?: boolean;
  //isDefaultNodeCopy property should be true when the node is a copy (in the customer forest) of a default node
  //a default node is identified by the forest in which exists -> a default node will never be present in the customer forest
  isDefaultNodeCopy?: boolean;
  isSelected?: boolean;
}
