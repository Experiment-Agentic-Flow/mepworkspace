import { PipingItem } from './piping-item.model';


export class PipingItemViewModel extends PipingItem {

  totalPrice: number;
  totalLabor: number;

  constructor(pipingItem: Partial<PipingItem>) {
    
    super();
    Object.assign(this, pipingItem);
    this.totalPrice = this.price * this.discountMultiplier * this.quantity;
    this.totalLabor = this.labor * this.laborFactor * this.quantity;
    
  }

}