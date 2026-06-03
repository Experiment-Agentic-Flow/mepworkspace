import { DocumentType } from '@hcworkspace/materials-gpt/shared/model';

export const DocumentTypeHeaderFilter = [
  { text: 'Invoices', value: DocumentType.Invoice },
  { text: 'POs', value: DocumentType.PurchaseOrder },
  { text: 'Quotes', value: DocumentType.Quote },
];
