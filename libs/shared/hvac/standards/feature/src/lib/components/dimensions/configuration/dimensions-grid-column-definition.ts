import { createColumnOptions, createCustomRule, createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { Injectable } from '@angular/core';
import { featureScopeName } from '../../../transloco.scope';
import { DimensionCellTemplateComponent } from '../templates/dimension-cell-template.component';
import { MeasurementType, UnitConversionService } from '../../../services/unit-conversion.service';
import { Shape } from '@hcworkspace/shared/hvac/standards/model';
import { PropertiesConfigurationService } from '../../../services/properties-configuration.service';

@Injectable()
export class DimensionsGridColumnDefinition {
  constructor(
    private translocoService: TranslocoService,
    private unitConversionService: UnitConversionService,
    private readonly properiesConfigurationService: PropertiesConfigurationService
  ) {}

  public shape: string;
  public onDimensionColumnDuplicateValidation: (event: any) => boolean = undefined;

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
    });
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
          min: this.unitConversionService.getDisplayMinLongSideDimension(),
          max: this.unitConversionService.getDisplayMaxLongSideDimension(),
          message: this.getDimensionRangeValidationMessage(),
        }),
        createCustomRule({
          type: 'custom',
          message: this.getDimensionUnicityValidationMessage(),
          validationCallback: this.onDuplicateValidation.bind(this),
        }),
      ],
      editorOptions: this.getDimensionEditorOptions(),
      customCellTemplate: {
        templateName: 'dimensionTemplate',
        component: DimensionCellTemplateComponent,
      },
    });
  }

  private getDimensionRangeValidationMessage(): string {
    return this.shape === Shape[Shape.Rectangular]
      ? this.translocoService.translate(`${featureScopeName}.dimensions.validationRangeErrorMessageRectangular`, {
          minValue: this.unitConversionService.getDisplayMinLongSideDimension(),
          maxValue: this.unitConversionService.getDisplayMaxLongSideDimension(),
        })
      : this.translocoService.translate(`${featureScopeName}.dimensions.validationRangeErrorMessageRound`, {
          minValue: this.unitConversionService.getDisplayMinLongSideDimension(),
          maxValue: this.unitConversionService.getDisplayMaxLongSideDimension(),
        });
  }

  private getDimensionUnicityValidationMessage(): string {
    return this.shape === Shape[Shape.Rectangular]
      ? this.translocoService.translate(`${featureScopeName}.dimensions.validationUnicityErrorMessageRectangular`)
      : this.translocoService.translate(`${featureScopeName}.dimensions.validationUnicityErrorMessageRound`);
  }

  private getGaugeCaption(): string {
    const caption = this.translocoService.translate(`${featureScopeName}.standards.pressureClass.gauge`);
    return caption;
  }

  private getDimensionCaption(): string {
    const caption = this.translocoService.translate(
      `${featureScopeName}.standards.pressureClass.${this.shape.toLowerCase()}.label`
    );
    return caption;
  }

  getDefaultEditorOptions() {
    return {
      elementAttr: { class: 'right-align' },
      inputAttr: { class: 'right-align' },
    };
  }

  getDimensionEditorOptions() {
    return {
      ...this.getDefaultEditorOptions(),
      format: 'fixedPoint',
      mode: 'number',
      // this min is set for not allowing user to add negative values
      min: 0,
      showSpinButtons: false,
      valueChangeEvent: 'keyup',
      onKeyDown: (event) => this.properiesConfigurationService.keyDownValidator(event),
      onPaste: (event) => this.properiesConfigurationService.pasteEvent(event, MeasurementType.Length, /\D/g),
    };
  }
  getLookupEditorOptions() {
    return {
      ...this.getDefaultEditorOptions(),
      showDataBeforeSearch: true,
      searchTimeout: 0,
      placeholder: '',
      onKeyDown: (event) => this.properiesConfigurationService.keyDownValidator(event),
    };
  }

  onDuplicateValidation(event: any): boolean {
    if (this.onDimensionColumnDuplicateValidation) {
      return this.onDimensionColumnDuplicateValidation(event);
    }

    return true;
  }
}
