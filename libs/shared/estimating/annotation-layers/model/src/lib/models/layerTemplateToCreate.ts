export interface LayerTemplateToCreate {
  id: string;
  forestId: string;
  treeName: string;
  accountPolicyClaim: string;
  metadata: LayerTemplateMetadata;
}

export interface LayerTemplateMetadata {
  description: string;
  industries: string[];
}
