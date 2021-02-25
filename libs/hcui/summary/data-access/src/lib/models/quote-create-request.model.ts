import { QuoteSupplierModel } from "./quote-supplier.model";

export interface QuoteCreateRequestModel {
  customerName: string;
  quoteName: string;

  estimateId: string;
  estimateName?: string;

  estimateLineItemIds: string[];

  suppliers: QuoteSupplierModel[];

  dueDate?: Date;

  fromAddress?: string;
  fromName?: string;

  htmlContent?: string;
  textContent?: string;

  //attachments TBC
}
