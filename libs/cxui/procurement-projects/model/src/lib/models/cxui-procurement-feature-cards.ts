import { FeatureCardsType } from './feature-cards-enum';

export class CxuiProcurementFeatureCards {
  type: FeatureCardsType;
  newsText: string;
  totalsText: string;

  constructor() {}

  get TitleString(): string {
    switch (this.type) {
      case FeatureCardsType.Bom:
        return 'procurementProjects.boms';

      default:
        return 'CardType not found';
    }
  }

  get ImageName(): string {
    return FeatureCardsType[this.type].toLowerCase();
  }
}
