import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from '@angular/core';
import { WeightCellTemplateComponent } from '../templates/weight-cell-template.component';
import { featureScopeName } from '../../../transloco.scope';

@Injectable({ providedIn: 'root' }) // TODO Should this be provided in root?
export class GaugesGridColumnDefinition {
  
  isMetric = false; // TODO - take this from the appropriate place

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
      caption: this.geFlatSheetPriceCaption(),
      dataField: 'cost',
      name: 'cost',
    })
  }

  private getWeightsCaption() {
    console.log(new Date().toLocaleTimeString(), 'GaugesGridColumnDefinition', 'geFlatSheetPriceCaption'); // TODO remove logging

    const weightUnitSymbol = this.isMetric ? this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.kilogramAbbreviated`)
     : this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.poundsAbbreviated`);
     const areaUnitSymbol = this.isMetric ? this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.squareMetersAbbreviated`)
     : this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.squareFeetAbbreviated`);

    // TODO - shouldn't these translations be computed only once (maybe in the constructor). Note that the user can change the measurement unit.
    const caption = this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.weight`) + ' ' + `(${weightUnitSymbol}/${areaUnitSymbol})`;
    return caption;
  }

  private geFlatSheetPriceCaption() {
    console.log(new Date().toLocaleTimeString(), 'GaugesGridColumnDefinition', 'geFlatSheetPriceCaption'); // TODO remove logging

    const currencySymbol = '$'; // TODO currency implement this properly when the approach is decided
    const weightUnitSymbol = this.isMetric ? this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.kilogramAbbreviated`)
     : this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.poundsAbbreviated`);

    // TODO - shouldn't these translations be computed only once (maybe in the constructor). Note that the user can change the measurement unit.
    const caption = this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.flatSheetPrice`)
      + ' ' + `(${currencySymbol}/${weightUnitSymbol})`;
    return caption;
  }
}