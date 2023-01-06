import { ContentProvider } from '@hcworkspace/data-models/estimate-models';

export interface EstimateLineItemCreationConfig {
  itemId: string;
  estimateId: string;
  contentProvider: ContentProvider;
  drawingId?: string;
  drawingName?: string;
}
