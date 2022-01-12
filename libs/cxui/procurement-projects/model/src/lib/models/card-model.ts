import { CardType } from './card-enum';

export class CardModel {
  type: CardType;
  newsText: string;
  totalsText: string;

  constructor() {}

  get TitleString(): string {
    switch (this.type) {
      case CardType.Bom:
        return 'procurementProjects.boms';

      default:
        return 'CardType not found';
    }
  }

  get ImageName(): string {
    return CardType[this.type].toLowerCase();
  }
}
