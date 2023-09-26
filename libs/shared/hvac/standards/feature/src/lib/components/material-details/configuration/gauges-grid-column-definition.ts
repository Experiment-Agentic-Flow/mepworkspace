import { MEPGridComponent, createAsyncRule, createColumnOptions, createCustomRule, createRangeRule, createRequiredRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable, OnDestroy, ViewChild } from '@angular/core';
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
          max: 999999.99999,
          message: this.translocoService.translate(`${featureScopeName}.materials.validationErrors.weight.metricMax`),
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
          max: 999999.99999,
          message: this.translocoService.translate(`${featureScopeName}.materials.validationErrors.flatSheetPrice.metricMax`),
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
      format: '#,##0.####',
      mode: 'number',
      precision: 5,
      pattern: '[^-]+',
      onFocusedCellChanging: this.truncateValue,
      onInitialized: (event) => this.updateInitialValue(event, measurementType)
    };
  }

  public truncateValue(event) {
    const stringParts = String(event.event.target.value).split('.');
    stringParts[0] = stringParts[0].replace(/\,+/g, '').slice(0, 6);
    event.event.target.value = stringParts.join('.');
  };

  //TODO: remove if is not needed 
  public updateValueToSave(event, measurementType: MeasurementType) {
    alert('Please');
    this.truncateValue(event);
    event.event.target.value = this.unitConversionService.convertToSave(event.event.target.value, measurementType);
  };

  public updateInitialValue(event, measurementType: MeasurementType) {
    let oldValue = event.component.option("value");
    event.component.option("value", this.unitConversionService.convertToDisplay(oldValue, measurementType));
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
