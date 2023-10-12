import { LayerNodeToCreate } from './layerNodeChange';
import { LayerTemplateMetadata } from './layerTemplateMetadata';

export interface LayerTemplateToCreate {
  name: string;
  metadata: LayerTemplateMetadata;
  layers: LayerNodeToCreate[];
}
