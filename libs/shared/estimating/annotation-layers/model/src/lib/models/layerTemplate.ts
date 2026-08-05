import { Layer } from './layer';

export interface LayerTemplate {
  id: string;
  name: string;
  description?: string;
  industries: string[];
  layers: Layer[];
}
