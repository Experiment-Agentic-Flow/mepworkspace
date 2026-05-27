export class TotalsPageItemCalculatedValue {
  public total: number;
  public quantity: number;

  constructor(total = 0, quantity = 0) {
    this.total = total;
    this.quantity = quantity;
  }
}
