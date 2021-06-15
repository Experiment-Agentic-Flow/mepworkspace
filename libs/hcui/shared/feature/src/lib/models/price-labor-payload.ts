export class PriceLaborPayload {
  price: number;
  labor: number;
  quantity: number;
  priceLaborUnit: number;

  constructor(price: number, labor: number, quantity: number, priceLaborUnit: number) {
    this.price = price;
    this.labor = labor;
    this.quantity = quantity;
    this.priceLaborUnit = priceLaborUnit;
  }
}
