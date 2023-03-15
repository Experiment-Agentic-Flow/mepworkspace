import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from '@angular/core';
import mockData from '../../../assets/json/gaugeMock.json';
import { GaugeCellTemplateComponent } from '../templates/gauge-cell-template.component';
import { WeightCellTemplateComponent } from '../templates/weight-cell-template.component';
@Injectable()
export class TestConfigurationGridColumnDefinition {
  
  isMetric: boolean = false; // AC 3

  public importedHeadersCount: number;
  constructor(private translocoService: TranslocoService) {
    this.importedHeadersCount = mockData.length;
  }

  get gauge() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      allowEditing: false,
      caption: 'Gauge',
      cssClass: 'right-align',
      dataField: 'gauge',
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
      caption: this.getWeightsCaption(),// AC 3
      cssClass: 'right-align',
      dataField: 'weight',
      name: 'weight',
      customCellTemplate : {
        templateName: 'weightTemplate',
        component: WeightCellTemplateComponent
      },
    })
  }

  get flatSheetLength() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      allowEditing: true,
      caption: 'Flat Sheet Length',
      cssClass: 'right-align',
      dataField: 'flatSheetLength',
      name: 'flatSheetLength',  
      // width: '80%', // use as example for AC 4
    })
  }

  get flatSheetPrice() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      allowEditing: true,
      caption: 'Flat Sheet Price',
      cssClass: 'right-align',
      dataField: 'flatSheetPrice',
      name: 'flatSheetPrice',
      // customCellTemplate : {
      //   templateName: 'flatSheetPriceTemplate',
      //   component: ???CellTemplateComponent
      // },
    })
  }

  // AC 3
  getWeightsCaption() { 
    return 'Weight ' + (this.isMetric ? '(kg/sqm)' : '(lb/sqft)');
  }

}