import { LayerMetadata } from './layerNode';

export type LayerNodeChange = LayerNodeToCreate | LayerNodeToUpdate;

export interface LayerNodeToCreate {
  id?: string;
  nodeName: string;
  metadata: LayerMetadata;
}

export interface LayerNodeToUpdate extends LayerNodeToCreate {
  id: string;
  deleted?: boolean;
}
