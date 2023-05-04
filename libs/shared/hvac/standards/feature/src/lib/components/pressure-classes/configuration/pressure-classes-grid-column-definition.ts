import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from '@angular/core';
import { featureScopeName } from '../../../transloco.scope';
import { DimensionCellTemplateComponent } from '../templates/dimension-cell-template.component';

@Injectable()
export class PressureClassesGridColumnDefinition {

  constructor(private translocoService: TranslocoService) { }

  get gauge() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      allowEditing: true,
      caption: this.getGaugeCaption(),
      dataField: 'gauges',
      name: 'gauge',
      dataType: 'string',
      // calculateDisplayValue: (rowData) => rowData.gauge,
      calculateCellValue: (rowData) => rowData.gauge,
      showEditorAlways: true,
      lookup: { allowClearing: false, /*displayExpr: 'gaugeNumber'*/ },
      editorOptions: this.getLookupOptions(),
    })
  }

  get dimension() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      allowEditing: true,
      caption: this.getDimensionCaption(),
      dataField: 'dimension',
      name: 'dimension',
      editorOptions: this.getDefaultEditorOptions(),
      customCellTemplate: {
        templateName: 'dimensionTemplate',
        component: DimensionCellTemplateComponent
      },
    })
  }

  private getGaugeCaption() {
    const caption = this.translocoService.translate(`${featureScopeName}.standards.pressureClass.gauge`);
    return caption;
  }

  private getDimensionCaption() {
    const caption = this.translocoService.translate(`${featureScopeName}.standards.pressureClass.dimension`);
    return caption;
  }

  private getDefaultEditorOptions() {
    return {
      elementAttr: {class: 'right-align'},
      inputAttr: {class: 'right-align'}
    };
  }

  private getLookupOptions() {
    return {
      ...this.getDefaultEditorOptions(),
      showDataBeforeSearch: true,
      searchTimeout: 0,
      placeholder: '',
      // onFocusIn: (event) => this.onFocusIn(event),
    };
  }

  // private onFocusIn(event) {
  //   setTimeout(() => {
  //     console.log('onFocusIn', event);
  //     if(!event.component.option('open')) {
  //       event.component.open();
  //     }
  //   }, 100)
  // }
}
