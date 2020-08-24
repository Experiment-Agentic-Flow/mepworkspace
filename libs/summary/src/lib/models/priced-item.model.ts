export class PricedItem {
  id: string;
  fittingId: string;
  system: string;
  material: string;
  materialImage: string;
  itemDescription: string;
  itemType: string;
  manufacturer: string;
  size: string;
  quantity: number;
  quantityUnit: string;
  isPriceChanged: boolean;
  price: number;
  priceUnit: string;
  pricePerUnit: string;
  discountMultiplier: number;
  discountMultiplierManuallyChanged: boolean;
  netPrice: number;
  netPriceManuallyChanged: boolean;
  laborHours: number;
  laborHoursManuallyChanged: boolean;
  laborFactor: number;
  subProductName = 'default';
  drawingName: string;
  vendor: string;
  sendQuoteModelSubject: string;
  isMultipleVendorQuote: boolean;
  originId: string;
  vendorQuotes: VendorQuoteView[];
  catalog: any; // import { Catalog } from "@hcworkspace/persist";
  catalogueNumber: string;
}

export interface VendorQuoteView
{
    subject: string;
}

export class VendorQuoteViewModel implements VendorQuoteView {

  constructor() {

 }


  subject: string = null;

}
