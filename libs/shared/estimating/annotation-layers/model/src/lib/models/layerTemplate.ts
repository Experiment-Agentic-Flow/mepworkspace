import { LayerNode } from './layerNode';

export interface LayerTemplate {
  id: string;
  name: string;
  description?: string;
  industries: string[];
  layers: LayerNode[];
}
