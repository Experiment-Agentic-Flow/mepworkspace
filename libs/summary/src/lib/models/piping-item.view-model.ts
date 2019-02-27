import { PipingItem } from './piping-item.model';


export class PipingItemViewModel extends PipingItem {

  priceTotal: number;
  laborTotal: number;

  constructor(pipingItem: Partial<PipingItem>) {
    super();
    Object.assign(this, pipingItem);
    this.priceTotal = (this.listPrice * this.quantity) * ((100 - (this.quotedDiscount || 0))/100);
    this.laborTotal = this.quantity * this.labor;
  }

}