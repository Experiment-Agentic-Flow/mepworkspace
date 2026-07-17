export class TradePieceListCheckBox {
  id: string;
  code: string;
  name: string;
  isChecked: boolean;

  constructor(trade: { id: string; code: string; name: string }, isChecked = false) {
    this.id = trade.id;
    this.code = trade.code;
    this.name = trade.name;
    this.isChecked = isChecked;
  }
}
