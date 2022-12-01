export class PriceLaborPayload {
  price: number;
  labor: number;
  quantity: number;

  constructor(price: number, labor: number, quantity: number) {
    this.price = price;
    this.labor = labor;
    this.quantity = quantity;
  }
}
