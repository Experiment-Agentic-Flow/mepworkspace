import { MEPGridComponent, createColumnOptions, createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable, OnDestroy } from '@angular/core';
import { WeightCellTemplateComponent } from '../templates/weight-cell-template.component';
import { featureScopeName } from '../../../transloco.scope';
import { FlatSheetPriceCellTemplateComponent } from '../templates/flat-sheet-price-cell-template.component';
import { StateService } from '@hcworkspace/shared/hvac/hvac-settings/feature';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MeasurementType, UnitConversionService } from '../../../services/unit-conversion.service';

@Injectable()
export class GaugesGridColumnDefinition implements OnDestroy {
  private currency: string;
  private readonly unsubscribe$ = new Subject();
  gridComponent: MEPGridComponent;

  constructor(
    private translocoService: TranslocoService,
    private readonly stateService: StateService,
    private readonly unitConversionService: UnitConversionService) {
    this.stateService.region$.pipe(takeUntil(this.unsubscribe$)).subscribe(region => {
      this.currency = this.getCurrencySymbolBasedOnRegion(region);
    })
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
      validationRules: [
        createRangeRule({
          max: this.unitConversionService.isMetric ? UnitConversionService.maxMetricWeightValue : UnitConversionService.maxImperialWeightValue,
          message: this.translocoService.translate(this.unitConversionService.isMetric ?
            `${featureScopeName}.materials.validationErrors.weight.metricMax` : `${featureScopeName}.materials.validationErrors.weight.imperialMax`),
        })
      ],
      editorOptions: this.getEditorOptions(MeasurementType.MassPerArea),
      customCellTemplate: {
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
      editorOptions: this.getEditorOptions(MeasurementType.UnitlessPerMass),
      customCellTemplate: {
        templateName: 'flatSheetPriceTemplate',
        component: FlatSheetPriceCellTemplateComponent
      },
      validationRules: [
        createRangeRule({
          min: 0.0,
          max: this.unitConversionService.isMetric ? UnitConversionService.maxMetricFlatSheetPriceValue : UnitConversionService.maxImperialFlatSheetPriceValue,
          message: this.translocoService.translate(this.unitConversionService.isMetric ? `${featureScopeName}.materials.validationErrors.flatSheetPrice.metricMax` :
            `${featureScopeName}.materials.validationErrors.flatSheetPrice.imperialMax`),
        })
      ],
    })
  }

  private getWeightsCaption() {
    const weightUnitSymbol = this.unitConversionService.isMetric ? this.translocoService.translate(`${featureScopeName}.materials.units.kilogram`)
      : this.translocoService.translate(`${featureScopeName}.materials.units.pound`);
    const areaUnitSymbol = this.unitConversionService.isMetric ? this.translocoService.translate(`${featureScopeName}.materials.units.squareMeter`)
      : this.translocoService.translate(`${featureScopeName}.materials.units.squareFoot`);

    const caption = this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.weight`) + ' ' + `(${weightUnitSymbol}/${areaUnitSymbol})`;
    return caption;
  }

  private getFlatSheetPriceCaption() {
    const weightUnitSymbol = this.unitConversionService.isMetric ? this.translocoService.translate(`${featureScopeName}.materials.units.kilogram`)
      : this.translocoService.translate(`${featureScopeName}.materials.units.pound`);

    const caption = this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.flatSheetPrice`)
      + ' ' + `(${this.currency}/${weightUnitSymbol})`;
    return caption;
  }

  private getEditorOptions(measurementType: MeasurementType) {
    return {
      format: '#,##0.#####',
      mode: 'number',
      min: 0,
      precision: 5,
      pattern: '[^-]+',
      // TODO: check if this is actually necessary 
      onKeyDown: (event) => this.keyDownValidator(event),
      onInitialized: (event) => this.updateInitialValue(event, measurementType)
    };
  }

  public truncateValue(event) {
    const stringParts = String(event.event.target.value).split('.');
    stringParts[0] = stringParts[0].replace(/\,+/g, '').slice(0, 6);
    event.event.target.value = stringParts.join('.');
  };

  public updateInitialValue(event, measurementType: MeasurementType) {
    let oldValue = event.component.option("value");
    let convertedValue = this.unitConversionService.convertToDisplay(oldValue, measurementType);
    event.component.option("value", convertedValue);

  }

  keyDownValidator(event) {
    // if the 'key' value is longer than 1 character, it is a system key descriptor and should be fine
    if (event.event.key.length > 1) {
      return;
    }

    // if the value has only one character but is not a number, do not allow the keypress to propagate
    const numbers = /[0-9]/;
    if (!numbers.test(event.event.key) && event.event.key !== ".") {
      event.event.preventDefault();
    }
  }


  // Will return the currency based on the region specified
  private getCurrencySymbolBasedOnRegion(region: Region): string {
    switch (region) {
      case "UK":
        return "£";
      default:
        return "$";
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(false);
  }
}
