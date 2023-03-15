import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from '@angular/core';
import { GaugeCellTemplateComponent } from '../templates/gauge-cell-template.component';
import { WeightCellTemplateComponent } from '../templates/weight-cell-template.component';

@Injectable()
export class GaugesGridColumnDefinition {
  
  isMetric: boolean = false; // AC 3 TODO

  constructor(private translocoService: TranslocoService) {}

  get gauge() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      allowEditing: false,
      caption: 'Gauge', //TODO translation
      cssClass: 'right-align',
      dataField: 'gaugeNumber',
      name: 'gauge',
      customCellTemplate : {
        templateName: 'gaugeTemplate',
        component: GaugeCellTemplateComponent
      },
    })
  }

  get weight() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      allowEditing: true,
      caption: this.getWeightsCaption(),// AC 3 //TODO translation
      cssClass: 'right-align',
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
      allowResizing: true,
      allowReordering: false,
      allowEditing: true,
      caption: 'Flat Sheet Price', //TODO currency //TODO translation
      cssClass: 'right-align',
      dataField: 'cost',
      name: 'cost',
      // customCellTemplate : {
      //   templateName: 'flatSheetPriceTemplate', //TODO - needed?
      //   component: ???CellTemplateComponent
      // },
    })
  }

  // AC 3
  getWeightsCaption() { 
    return 'Weight ' + (this.isMetric ? '(kg/sqm)' : '(lb/sqft)'); //TODO
  }
}