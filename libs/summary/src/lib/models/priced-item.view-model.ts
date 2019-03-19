import { PricedItem } from './priced-item.model';


export class PricedItemViewModel extends PricedItem {

  totalPrice: number;
  totalLabor: number;

  constructor(pricedItem: Partial<PricedItem>) {
    
    super();
    Object.assign(this, pricedItem);
    this.totalPrice = this.price * this.discountMultiplier * this.quantity;
    this.totalLabor = this.laborHours * this.laborFactor * this.quantity;
    
  }

}