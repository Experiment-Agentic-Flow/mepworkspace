import { LayerTemplateTreeToCreate } from './layerTemplateTreeToCreate';

export interface LayerTemplateTreeToUpdate extends LayerTemplateTreeToCreate {
  treeId: string;
}
