import { DocumentType } from '../enums/document-type.enum';

export const DocumentTypeHeaderFilter = [
  { text: 'Catalogs', value: DocumentType.Catalogs },
  { text: 'Invoices', value: DocumentType.Invoices },
  { text: 'POs', value: DocumentType.PurchaseOrders },
  { text: 'Quotes', value: DocumentType.Quotes },
];
