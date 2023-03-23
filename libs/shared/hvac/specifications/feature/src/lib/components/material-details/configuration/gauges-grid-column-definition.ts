import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from '@angular/core';
import { WeightCellTemplateComponent } from '../templates/weight-cell-template.component';
import { featureScopeName } from '../../../transloco.scope';

@Injectable()
export class GaugesGridColumnDefinition {
  
  isMetric = false;

  constructor(private translocoService: TranslocoService) {}

  get gauge() {
    return createColumnOptions({
      alignment: 'right',
      allowResizing: true,
      allowReordering: false,
      allowEditing: false,
      caption: this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.gauge`),
      dataField: 'gaugeNumber',
      name: 'gauge',
    })
  }

  get weight() {
    return createColumnOptions({
      alignment: 'right',
      allowResizing: true,
      allowReordering: false,
      allowEditing: true,
      caption: this.getWeightsCaption(),
      dataField: 'weight',
      name: 'weight',
      customCellTemplate : {
        templateName: 'weightTemplate',
        component: WeightCellTemplateComponent
      },
    })
  }

  get flatSheetPrice() {
    return createColumnOptions({
      alignment: 'right',
      allowResizing: true,
      allowReordering: false,
      allowEditing: true,
      caption: this.getFlatSheetPriceCaption(),
      dataField: 'cost',
      name: 'cost',
    })
  }

  private getWeightsCaption() {
    const weightUnitSymbol = this.isMetric ? this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.kilogramAbbreviated`)
     : this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.poundsAbbreviated`);
     const areaUnitSymbol = this.isMetric ? this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.squareMetersAbbreviated`)
     : this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.squareFeetAbbreviated`);

    const caption = this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.weight`) + ' ' + `(${weightUnitSymbol}/${areaUnitSymbol})`;
    return caption;
  }

  private getFlatSheetPriceCaption() {
    const currencySymbol = '$';
    const weightUnitSymbol = this.isMetric ? this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.kilogramAbbreviated`)
     : this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.poundsAbbreviated`);

    const caption = this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.flatSheetPrice`)
      + ' ' + `(${currencySymbol}/${weightUnitSymbol})`;
    return caption;
  }
}