import { Type } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { FeatureCardsType } from './feature-cards-enum';

export class CxuiProcurementFeatureCards {
  type: FeatureCardsType;
  newsText: string;
  totalsText: string;

  constructor(private translocoService: TranslocoService) {}

  get Title(): string {
    switch (this.type) {
      case FeatureCardsType.Bom:
        return this.translocoService.translateObject('procurementProjects.boms');

      default:
        return 'FeatureCardsType not found';
    }
  }

  get ImageName(): string {
    return FeatureCardsType[this.type].toLowerCase();
  }
}
