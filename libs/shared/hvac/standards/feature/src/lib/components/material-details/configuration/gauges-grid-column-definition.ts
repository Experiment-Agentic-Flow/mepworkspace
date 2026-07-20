import { MEPGridComponent, createColumnOptions, createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { Injectable, OnDestroy } from '@angular/core';
import { WeightCellTemplateComponent } from '../templates/weight-cell-template.component';
import { featureScopeName } from '../../../transloco.scope';
import { FlatSheetPriceCellTemplateComponent } from '../templates/flat-sheet-price-cell-template.component';
import { StateService } from '@hcworkspace/shared/hvac/hvac-settings/feature';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MeasurementType, UnitConversionService } from '../../../services/unit-conversion.service';
import { PropertiesConfigurationService } from '../../../services/properties-configuration.service';

@Injectable()
export class GaugesGridColumnDefinition implements OnDestroy {
  private currency: string;
  private readonly unsubscribe$ = new Subject<boolean>();
  gridComponent: MEPGridComponent;

  constructor(
    private translocoService: TranslocoService,
    private readonly stateService: StateService,
    private readonly unitConversionService: UnitConversionService,
    private readonly propertiesService: PropertiesConfigurationService
  ) {
    this.stateService.region$.pipe(takeUntil(this.unsubscribe$)).subscribe((region) => {
      this.currency = this.getCurrencySymbolBasedOnRegion(region);
    });
  }

  get gauge() {
    return createColumnOptions({
      alignment: 'right',
      allowResizing: true,
      allowReordering: false,
      allowEditing: false,
      caption: this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.gauge`),
      dataField: 'label',
      name: 'gauge',
    });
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
      validationRules: [
        createRangeRule({
          min: 0.0,
          max: this.unitConversionService.isMetric
            ? UnitConversionService.maxMetricWeightValue
            : UnitConversionService.maxImperialWeightValue,
          message: this.getValidationErrorMessage(MeasurementType.MassPerArea),
        }),
      ],
      editorOptions: this.getEditorOptions(MeasurementType.MassPerArea),
      customCellTemplate: {
        templateName: 'weightTemplate',
        component: WeightCellTemplateComponent,
      },
    });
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
      validationRules: [
        createRangeRule({
          min: 0.0,
          max: this.unitConversionService.isMetric
            ? UnitConversionService.maxMetricFlatSheetPriceValue
            : UnitConversionService.maxImperialFlatSheetPriceValue,
          message: this.getValidationErrorMessage(MeasurementType.UnitlessPerMass),
        }),
      ],
      editorOptions: this.getEditorOptions(MeasurementType.UnitlessPerMass),
      customCellTemplate: {
        templateName: 'flatSheetPriceTemplate',
        component: FlatSheetPriceCellTemplateComponent,
      },
    });
  }

  private getValidationErrorMessage(measurementType: MeasurementType): string {
    let maxValue = 0;
    let precision = 0;
    switch (measurementType) {
      case MeasurementType.MassPerArea:
        maxValue = this.unitConversionService.isMetric
          ? UnitConversionService.maxMetricWeightValue
          : UnitConversionService.maxImperialWeightValue;
        precision = 11;
        break;
      case MeasurementType.UnitlessPerMass:
        maxValue = this.unitConversionService.isMetric
          ? UnitConversionService.maxMetricFlatSheetPriceValue
          : UnitConversionService.maxImperialFlatSheetPriceValue;
        precision = 10;
        break;
    }
    return this.translocoService.translate(`${featureScopeName}.materials.validationErrorMessage`, {
      maxValue: maxValue.toPrecision(precision),
    });
  }

  private getWeightsCaption() {
    const weightUnitSymbol = this.unitConversionService.isMetric
      ? this.translocoService.translate(`${featureScopeName}.materials.units.kilogram`)
      : this.translocoService.translate(`${featureScopeName}.materials.units.pound`);
    const areaUnitSymbol = this.unitConversionService.isMetric
      ? this.translocoService.translate(`${featureScopeName}.materials.units.squareMeter`)
      : this.translocoService.translate(`${featureScopeName}.materials.units.squareFoot`);

    const caption =
      this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.weight`) +
      ' ' +
      `(${weightUnitSymbol}/${areaUnitSymbol})`;
    return caption;
  }

  private getFlatSheetPriceCaption() {
    const weightUnitSymbol = this.unitConversionService.isMetric
      ? this.translocoService.translate(`${featureScopeName}.materials.units.kilogram`)
      : this.translocoService.translate(`${featureScopeName}.materials.units.pound`);

    const caption =
      this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.flatSheetPrice`) +
      ' ' +
      `(${this.currency}/${weightUnitSymbol})`;
    return caption;
  }

  private getEditorOptions(measurementType: MeasurementType) {
    return {
      format: measurementType === MeasurementType.UnitlessPerMass ? '#,##0.####' : '#,##0.#####',
      mode: 'number',
      min: 0,
      valueChangeEvent: 'keyup',
      precision: measurementType === MeasurementType.UnitlessPerMass ? 4 : 5,
      pattern: '[^-]+',
      onKeyDown: (event) => this.propertiesService.keyDownValidator(event),
      onPaste: (event) => this.propertiesService.pasteEvent(event, measurementType, /[^0-9.]/g),
    };
  }

  // Will return the currency based on the region specified
  private getCurrencySymbolBasedOnRegion(region: Region): string {
    if (region === 'UK') {
      return '£';
    } else {
      return '$';
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(false);
  }
}
