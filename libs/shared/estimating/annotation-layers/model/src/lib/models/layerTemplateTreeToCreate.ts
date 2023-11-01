import { LayerTemplateMetadata } from './layerTemplateMetadata';

export interface LayerTemplateTreeToCreate {
  forestId: string;
  treeName: string;
  accountPolicyClaim: string;
  metadata: LayerTemplateMetadata;
}
