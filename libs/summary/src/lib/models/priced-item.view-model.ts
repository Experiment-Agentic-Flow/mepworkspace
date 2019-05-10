import { PricedItem } from './priced-item.model';


export class PricedItemViewModel extends PricedItem {

  totalPrice: number;
  totalLabor: number;

  constructor(pricedItem: PricedItem) {
    super();
    Object.assign(this, pricedItem);
    this.totalPrice = calculateTotalPrice(pricedItem);
    this.totalLabor = calculateTotalLabor(pricedItem);
    if (pricedItem.itemType === 'Cross' || pricedItem.itemType==='Bushing') {
      this.subProductName = 'x';
    }
  }
}
  
export function calculateTotalPrice(pricedItem: PricedItem) {
  return pricedItem.quantity * pricedItem.netPrice;
}

export function calculateTotalLabor(pricedItem: PricedItem) {
  return pricedItem.laborHours * pricedItem.laborFactor * pricedItem.quantity;
}