export interface PurchaseOrder {
  id: string;
  poNumber: string;
  status: string;
  supplier: string;
  description: string;
  dateRequired: Date;
  creationDate: Date;
  internalNotes: string;
}
