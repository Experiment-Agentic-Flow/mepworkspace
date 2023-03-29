import { PricedItem, VendorQuote } from '@hcworkspace/hcui/summary/data-access';
import { SummaryCalculationsService } from '@hcworkspace/shared/legacy/utils-common';

export class PricedItemViewModel {
  material;
  materialImage;
  itemDescription;
  itemType;
  size;
  manufacturer;
  isPriceChanged;
  price;
  laborFactor;
  laborHours;
  laborHoursManuallyChanged;
  discountMultiplier;
  discountMultiplierManuallyChanged;
  netPrice;
  netPriceManuallyChanged;
  pricePerUnit;
  subProductName;
  vendor;
  sendQuoteModelSubject;
  originId: string;
  vendorQuotes: VendorQuote[];
  isMultipleVendorQuote: boolean;
  catalogueNumber: string;

  private pricedItems: PricedItem[] = [];

  constructor() {}

  addItem(item: PricedItem) {
    if (this.pricedItems.length === 0) {
      this.material = item.material;
      this.materialImage = item.materialImage;
      this.itemType = item.itemType;
      this.itemDescription = item.itemDescription;
      this.size = item.size;
      this.manufacturer = item.manufacturer;
      this.isPriceChanged = item.isPriceChanged;
      this.price = item.price;
      this.laborFactor = item.laborFactor;
      this.laborHours = item.laborHours;
      this.laborHoursManuallyChanged = item.laborHoursManuallyChanged;
      this.discountMultiplier = item.discountMultiplier;
      this.discountMultiplierManuallyChanged = item.discountMultiplierManuallyChanged;
      this.netPrice = item.netPrice;
      this.netPriceManuallyChanged = item.netPriceManuallyChanged;
      this.pricePerUnit = item.pricePerUnit;
      this.subProductName = 'default'; //TODO: change this when subProductName is provided from takeOff
      this.vendor = item.vendor;
      this.sendQuoteModelSubject = item.sendQuoteModelSubject;
      this.originId = item.originId;
      this.vendorQuotes = item.vendorQuotes;
      this.isMultipleVendorQuote = item.isMultipleVendorQuote;
      this.catalogueNumber = item.catalogueNumber;
    }

    this.pricedItems.push(item);
  }

  getItemIds() {
    return this.pricedItems.map((x) => x.id);
  }

  get id() {
    return this.pricedItems.map((x) => x.id).join();
  }

  get drawingName() {
    return this.pricedItems.some((x) => x.drawingName !== this.pricedItems[0].drawingName)
      ? ''
      : this.pricedItems[0].drawingName;
  }

  get system() {
    return this.pricedItems.some((x) => x.system !== this.pricedItems[0].system) ? '' : this.pricedItems[0].system;
  }

  get quantity() {
    let quantityRetVal = 0;
    if (this.pricedItems[0].vendorQuotes) {
      const vendorQuoteExists = this.pricedItems[0].vendorQuotes.length > 0;
      if (vendorQuoteExists) {
        //collapse pricedItems by unique originId since quantity is not summed across
        //multipe vendor quote records
        const uniquePricedItems = this.pricedItems.filter(
          (thing, index, self) => index === self.findIndex((t) => t.originId === thing.originId)
        );
        quantityRetVal = uniquePricedItems.reduce((a, b) => a + b.quantity, 0);
      } else if (this.pricedItems[0].vendorQuotes.length === 0) {
        quantityRetVal = this.pricedItems.reduce((a, b) => a + b.quantity, 0);
      }
    } else {
      quantityRetVal = this.pricedItems.reduce((a, b) => a + b.quantity, 0);
    }
    return quantityRetVal;
  }

  get totalPrice() {
    return calculateTotalPrice(this.quantity, this.netPrice, this.pricePerUnit);
  }

  get totalLabor() {
    return calculateTotalLaborHours(this.laborHours, this.laborFactor, this.quantity, this.pricePerUnit);
  }

  get sortableSize() {
    return this.parseMultiDimensionalFractionString(this.size);
  }

  parseMultiDimensionalFractionString(fractions: string): string {
    const parts = fractions.split('x');
    const numbers = [0, 0, 0];
    for (let i = 0; i < parts.length; i++) {
      numbers[i] = this.parseFractionString(parts[i]);
    }
    // i.e. 000000.000000x000000.000000x000000.000000
    return numbers.map((n) => n.toFixed(6).padStart(13, '0')).join('x');
  }

  parseFractionString(fraction: string): number {
    if (fraction.includes('-')) {
      const parts = fraction.split('-');
      // i.e. 23-1/2 = 23 + 0.5 = 23.5
      return this.parseFractionString(parts[0]) + this.parseFractionString(parts[1]);
    } else if (fraction.includes('/')) {
      const parts = fraction.split('/');
      // i.e. 2/3 = 0.6666666666666
      const parsed = Number.parseInt(parts[0]) / Number.parseInt(parts[1]);
      return Number.isNaN(parsed) ? 0 : parsed;
    } else {
      const parsed = Number.parseFloat(fraction);
      return Number.isNaN(parsed) ? 0 : parsed;
    }
  }
}

export function calculateTotalPrice(quantity, netPrice, pricePerUnit) {
  //Need new instances because DI is not possible, will be removed with the new Summary
  const summaryCalculationsService: SummaryCalculationsService = new SummaryCalculationsService();
  return summaryCalculationsService.calculateTotalPrice(quantity, netPrice, pricePerUnit);
}

export function calculateTotalLaborHours(laborHours, laborFactor, quantity, pricePerUnit) {
  //Need new instances because DI is not possible, will be removed with the new Summary
  const summaryCalculationsService: SummaryCalculationsService = new SummaryCalculationsService();
  return summaryCalculationsService.calculateTotalLaborHours(laborHours, laborFactor, quantity, pricePerUnit);
}

export function round(number: number, decimals: number) {
  //Need new instances because DI is not possible, will be removed with the new Summary
  const summaryCalculationsService: SummaryCalculationsService = new SummaryCalculationsService();
  return summaryCalculationsService.round(number, decimals);
}
