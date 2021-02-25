import { ContentItem } from '@hcworkspace/data-models/estimate-models';

export interface AssemblyDetails {
  id: string;
  assemblyName: string;
  items: ContentItem[];
}
