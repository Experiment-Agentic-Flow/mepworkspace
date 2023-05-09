import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from '@angular/core';
import { featureScopeName } from '../../../transloco.scope';
import { DimensionCellTemplateComponent } from '../templates/dimension-cell-template.component';
import { createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';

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
      calculateCellValue: (rowData) => rowData.gauge,
      showEditorAlways: true,
      lookup: { allowClearing: false },
      editorOptions: this.getLookupEditorOptions(),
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
      editorOptions: this.getDimensionEditorOptions(),
      validationRules: [
        createRangeRule({
          max: 1000,
          min: 0,
          message: this.translocoService.translate(`${featureScopeName}.standards.pressureClass.validation.dimension`),
        }),
      ],
      customCellTemplate: {
        templateName: 'dimensionTemplate',
        component: DimensionCellTemplateComponent
      },
    })
  }

  private getGaugeCaption(): string {
    const caption = this.translocoService.translate(`${featureScopeName}.standards.pressureClass.gauge`);
    return caption;
  }

  private getDimensionCaption(): string {
    const caption = this.translocoService.translate(`${featureScopeName}.standards.pressureClass.dimension`);
    return caption;
  }

  private getDefaultEditorOptions() {
    return {
      elementAttr: { class: 'right-align' },
      inputAttr: { class: 'right-align' }
    };
  }

  private getDimensionEditorOptions() {
    return {
      ...this.getDefaultEditorOptions(),
      mode: 'number',
      showSpinButtons: false,
      inputAttr: {
        class: 'right-align',
        max: 1000,
        min: 0
      },
      //onChange: this.limitValue,
    };
  }

  private getLookupEditorOptions() {
    return {
      ...this.getDefaultEditorOptions(),
      showDataBeforeSearch: true,
      searchTimeout: 0,
      placeholder: '',
    };
  }

  // public limitValue(event): void {
  //   let value = event.event.target.value as number;
  //   if (value > 1000) {
  //     value = 1000;
  //   }
  //   else if (value < 0) {
  //     value = 0;
  //   }
  //   event.event.target.value = value.toString();
  // };
}
