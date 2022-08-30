import { QuoteSupplierModel } from "./quote-supplier.model";
import { AttachedFile } from "./send-quote.model";

export interface QuoteCreateRequestModel {
  customerName: string;
  quoteName: string;

  isSplitPriceLabourUnitEnabled: boolean;

  estimateId: string;
  estimateNumber?: string;
  estimateName?: string;

  estimateLineItemIds: string[];

  suppliers: QuoteSupplierModel[];

  dueDate?: Date;

  fromAddress?: string;
  fromName?: string;

  htmlContent?: string;

  attachments: AttachedFile[];
}
