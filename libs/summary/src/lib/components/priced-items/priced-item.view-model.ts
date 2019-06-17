import { PricedItem } from "../../models/priced-item.model";

export class PricedItemViewModel {

  material;
  materialImage;
  itemDescription;
  itemType;
  size;
  manufacturer;
  price;
  laborFactor;
  laborHours;
  laborHoursManuallyChanged
  discountMultiplier;
  discountMultiplierManuallyChanged
  netPrice;
  netPriceManuallyChanged;
  subProductName;

  private pricedItems: PricedItem[] = [];

  constructor() {
  }

  addItem(item: PricedItem) {

    if (this.pricedItems.length === 0) {
      this.material = item.material;
      this.materialImage = item.materialImage;
      this.itemType = item.itemType;
      this.itemDescription = item.itemDescription;
      this.size = item.size;
      this.manufacturer = item.manufacturer;
      this.price = item.price;
      this.laborFactor = item.laborFactor;
      this.laborHours = item.laborHours;
      this.laborHoursManuallyChanged = item.laborHoursManuallyChanged
      this.discountMultiplier = item.discountMultiplier;
      this.discountMultiplierManuallyChanged = item.discountMultiplierManuallyChanged;
      this.netPrice = item.netPrice;
      this.netPriceManuallyChanged = item.netPriceManuallyChanged;
      this.subProductName = 'default'; //TODO: change this when subProductName is provided from takeOff
    }

    this.pricedItems.push(item);
  }

  getItemIds() {
    return this.pricedItems.map(x => x.id);
  }

  get id() {
    return this.pricedItems.map(x => x.id).join();
  }

  get drawingName() {
    return this.pricedItems.some(x => x.drawingName !== this.pricedItems[0].drawingName) ? '' : this.pricedItems[0].drawingName;
  }

  get system() {
    return this.pricedItems.some(x => x.system !== this.pricedItems[0].system) ? '' : this.pricedItems[0].system;
  }

  get quantity() {
    return this.pricedItems.reduce((a, b) => a + b.quantity, 0)
  }

  get totalPrice() {
    return calculateTotalPrice(this.quantity, this.netPrice);
  }

  get totalLabor() {
    return calculateTotalLaborHours(this.laborHours, this.laborFactor, this.quantity);
  }

  get sortableSize() {
    return this.parseSize(this.size);
  }

  private parseSize(value: string): number {
    let sizeValue = 0;

    const stack = value.split(/[x]+/).map((x, index) => ({ textValue: x.trim(), position: index, multiplier: index === 0 ? 10000 : 1 }));
    while (stack.length > 0) {
      const sizeSegment = stack.shift();
      
      const measurements = sizeSegment.textValue.trim().match(/[\d' "\/\-\/x' .]+/);
      if (!measurements || measurements.length === 0) { return NaN; }

      if (measurements[0].includes('-')) {
        measurements[0].split('-').forEach(part => {
          stack.push({ textValue: part.trim(), position: sizeSegment.position, multiplier: sizeSegment.multiplier });
        });
        continue;
      }

      if (measurements[0].includes('/')) {
        const parts = measurements[0].split('/');
        sizeValue += round(Number.parseFloat(parts[0]) / (Number.parseFloat(parts[1]) * Math.pow(10, sizeSegment.position)), 4) * sizeSegment.multiplier;
      }
      else {
        sizeValue += round(Number.parseFloat(measurements[0]) / Math.pow(10, sizeSegment.position), 4) * sizeSegment.multiplier;      
      }
    }

    return round(sizeValue, 4);
  }
}

export function calculateTotalPrice(quantity, netPrice) {
  return quantity * round(netPrice, 2);
}

export function calculateTotalLaborHours(laborHours, laborFactor, quantity) {
  return laborHours * laborFactor * quantity;
}

export function round(number, precision) {
  return Math.ceil(number * Math.pow(10, precision)) / Math.pow(10, precision)
}
