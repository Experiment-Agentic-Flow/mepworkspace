export interface LayerNode {
  id: string;
  nodeName: string;
  treeId: string;
  forestId: string;
  deleted?: boolean;
  metadata?: LayerMetadata;
}

export interface LayerMetadata {
  styleReferenceId?: string;
}
