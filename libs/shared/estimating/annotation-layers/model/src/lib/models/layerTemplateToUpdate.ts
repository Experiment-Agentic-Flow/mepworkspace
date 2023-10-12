import { LayerNodeChange } from './layerNodeChange';
import { LayerTemplateMetadata } from './layerTemplateMetadata';

export interface LayerTemplateToUpdate {
  id: string;
  name: string;
  metadata: LayerTemplateMetadata;
  layers: LayerNodeChange[];
}
