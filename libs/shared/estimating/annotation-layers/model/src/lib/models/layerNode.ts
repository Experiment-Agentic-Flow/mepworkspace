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

export const DEFAULT_LAYER_ID = 'default';
export const DEFAULT_LAYER_NAME = 'Default';
