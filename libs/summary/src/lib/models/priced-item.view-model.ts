import { PricedItem } from './priced-item.model';


export class PricedItemViewModel extends PricedItem {

  totalPrice: number;
  totalLabor: number;

  constructor(pricedItem: PricedItem) {
    super();
    Object.assign(this, pricedItem);
    this.totalPrice = calculateTotalPrice(pricedItem);
    this.totalLabor = calculateTotalLabor(pricedItem);
    this.subProductName = 'default'; //TODO change this when subProductName is provided from takeOff
  }
}
  
export function calculateTotalPrice(pricedItem: PricedItem) {
  return pricedItem.quantity * pricedItem.netPrice;
}

export function calculateTotalLabor(pricedItem: PricedItem) {
  return pricedItem.laborHours * pricedItem.laborFactor * pricedItem.quantity;
}