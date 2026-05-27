export class TradePieceListCheckBoxChange {
  static allCheckBoxId = ""; // static for access outside this component

  id: string;
  isChecked: boolean;

  constructor(id: string, isChecked: boolean) {
    this.id = id;
    this.isChecked = isChecked;
  }
}
