import { LayerMetadata } from './layerNode';
import { LayerTemplateMetadata } from './layerTemplateMetadata';

export interface LayerTemplateToCreate {
  name: string;
  metadata: LayerTemplateMetadata;
  layers: LayerNodeToCreate[];
}
export interface LayerNodeToCreate {
  nodeName: string;
  metadata: LayerMetadata;
}
