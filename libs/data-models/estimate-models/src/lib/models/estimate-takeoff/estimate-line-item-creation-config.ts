import { ContentProvider } from '../content/content-provider';

export interface EstimateLineItemCreationConfig {
  itemId: string;
  estimateId: string;
  contentProvider: ContentProvider;
  drawingId?: string;
  drawingName?: string;
}
