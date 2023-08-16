//TODO: create model lib and move this there when data will be retrieved from server
export interface LayerTemplate {
  id: string;
  name: string;
  metadata: LayerTemplateMetadata;
}

export interface LayerTemplateMetadata {
  description?: string;
  industries: string[];
}
