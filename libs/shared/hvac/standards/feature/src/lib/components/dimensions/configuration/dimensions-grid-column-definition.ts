import { createColumnOptions, createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from '@angular/core';
import { featureScopeName } from '../../../transloco.scope';
import { DimensionCellTemplateComponent } from '../templates/dimension-cell-template.component';
import { UnitConversionService } from '../../../services/unit-conversion.service';
import { Shape } from '@hcworkspace/shared/hvac/standards/model';

@Injectable()
export class DimensionsGridColumnDefinition {

  constructor(private translocoService: TranslocoService, 
     private unitConversionService: UnitConversionService) {}

  public shape: string;

  get gauge() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      allowEditing: true,
      caption: this.getGaugeCaption(),
      dataField: 'gauges',
      name: 'gauge',
      dataType: 'number',
      calculateCellValue: (rowData) => rowData.gaugeLabel,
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
      dataField: 'longSideDimension',
      name: 'dimension',
      dataType: 'number',
      validationRules: [
        createRangeRule({
          min: this.getMinLongSideDimension(),
          max: this.getMaxLongSideDimension(),
          message: this.getValidationErrorMessage(),
        })
      ],
      editorOptions: this.getDimensionEditorOptions(),
      customCellTemplate: {
        templateName: 'dimensionTemplate',
        component: DimensionCellTemplateComponent
      },
    })
  }

  private getValidationErrorMessage(): string {
    return this.shape === Shape[Shape.Rectangular] 
      ? this.translocoService.translate(`${featureScopeName}.dimensions.validationRangeErrorMessageRectangular`, 
        { minValue: this.getMinLongSideDimension(), maxValue: this.getMaxLongSideDimension() })
      : this.translocoService.translate(`${featureScopeName}.dimensions.validationRangeErrorMessageRound`, 
      { minValue: this.getMinLongSideDimension(), maxValue: this.getMaxLongSideDimension() })
  }

  private getMinLongSideDimension() : number {
    return Math.round(this.unitConversionService.isMetric ? UnitConversionService.minMetricDimensionLongSideValue : UnitConversionService.minImperialDimensionLongSideValue);
  }

  private getMaxLongSideDimension() : number {
    return Math.round(this.unitConversionService.isMetric ? UnitConversionService.maxMetricDimensionLongSideValue : UnitConversionService.maxImperialDimensionLongSideValue);
  }

  private getGaugeCaption(): string {
    const caption = this.translocoService.translate(`${featureScopeName}.standards.pressureClass.gauge`);
    return caption;
  }

  private getDimensionCaption(): string {
    const caption = this.translocoService.translate(`${featureScopeName}.standards.pressureClass.${this.shape.toLowerCase()}.label`);
    return caption;
  }

  getDefaultEditorOptions() {
    return {
      elementAttr: { class: 'right-align' },
      inputAttr: { class: 'right-align' }
    };
  }

  getDimensionEditorOptions() {
    return {
      ...this.getDefaultEditorOptions(),
      format: 'fixedPoint',
      mode: 'number',
      pattern: '[^-]+',
      showSpinButtons: false,
      onKeyDown: (event) => this.keyDownValidator(event)
    };
  }

  getLookupEditorOptions() {
    return {
      ...this.getDefaultEditorOptions(),
      showDataBeforeSearch: true,
      searchTimeout: 0,
      placeholder: '',
      onKeyDown: (event) => this.keyDownValidator(event),
    };
  }

  keyDownValidator(event) {
    // if the 'key' value is longer than 1 character, it is a system key descriptor and should be fine
    if (event.event.key.length > 1) {
      return;
    }

    // if the value has only one character but is not a number, do not allow the keypress to propagate
    const numbers = /[0-9]/;
    if (!numbers.test(event.event.key)) {
      event.event.preventDefault();
    }

    // TODO - it looks like - can still be pressed
    if (event.event.key === "-") {
      event.event.preventDefault();
    }
  }
}
