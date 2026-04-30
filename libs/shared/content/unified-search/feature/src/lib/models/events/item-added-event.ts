export interface ItemAddedEvent {
  providerKey: string;
  data: Array<{ id: any }>;
  filterId: string;
}
