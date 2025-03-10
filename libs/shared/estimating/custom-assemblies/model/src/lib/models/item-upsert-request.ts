export interface ItemUpsertRequest {
  sourceId: string;
  source: string;
  calculationBase: string;
  quantity: number;
  frequency: number;
  sanitizedProps: any;
  isQuotedItem: boolean;
}
