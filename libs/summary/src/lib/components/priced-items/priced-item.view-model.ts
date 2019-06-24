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

    // calculate a single value to allow ordering of size across all dimensions
    let sizeValue = 0;
    
    // split size by dimension (x) - contribution from first dimension is increased by 10^4 to ensure range is adequate 
    const stack = value.split('x').map((x, index) => ({ textValue: x.trim(), position: index, multiplier: index === 0 ? 10000 : 1 })); // position == dimension
    while (stack.length > 0) {

      const sizeSegment = stack.shift(); // gets next item to be evaluated
    
      // makes sure size is valid format i.e. digits then optional hyphen then optional fraction
      const measurements = sizeSegment.textValue.trim().match(/[\d' "\/\-\.]+/);
      if (!measurements || measurements.length !== 1) { return NaN; } // should only have 1 part for a valid number

      if (measurements[0].includes('-')) { // number larger than 1 with a fractional component - add both parts to the stack because we need to evaluate each contribution separately

        // separate the whole number from fractional part
        measurements[0].split('-').forEach(part => {
          // push the whole number and fractional part onto the stack with the same position == dimension for range purposes, also sets the multiplier based on the dimension
          stack.push({ textValue: part.trim(), position: sizeSegment.position, multiplier: sizeSegment.multiplier }); 
        });
        continue;
      }
      
      if (measurements[0].includes('/')) { // fractional less than 1 - can evaluate contribution directly
        const parts = measurements[0].split('/');
        sizeValue += round(Number.parseFloat(parts[0]) / (Number.parseFloat(parts[1]) * Math.pow(10, sizeSegment.position)), 4) * sizeSegment.multiplier;
      }
      else { // whole numbers - can evaluate contribution directly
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
