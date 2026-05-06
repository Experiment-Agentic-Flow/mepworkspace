export interface ItemAddedEvent {
  providerKey: string;
  data: Array<{ id: any }>;
  filterKey?: string;
}
