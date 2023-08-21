import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from '@angular/core';
import { WeightCellTemplateComponent } from '../templates/weight-cell-template.component';
import { featureScopeName } from '../../../transloco.scope';
import { FlatSheetPriceCellTemplateComponent } from '../templates/flat-sheet-price-cell-template.component';
import { StateService } from '@hcworkspace/shared/hvac/hvac-settings/feature';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { MaterialDetailsUtils } from '../material-details-utils';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Injectable()
export class GaugesGridColumnDefinition {

  private isMetric: boolean;
  private currency: string;
  constructor(private translocoService: TranslocoService, private translocoLocaleService: TranslocoLocaleService, private readonly stateService: StateService) {

    this.stateService.userSettings$.subscribe((settings) => {
      this.isMetric = settings['measurementUnit'] === MaterialDetailsUtils.metricScaleUnit;
    });

    this.stateService.region$.subscribe(region => {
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
      editorOptions: this.getWeightEditorOptions(),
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
      editorOptions: this.getFlatSheetPriceEditorOptions(),
      customCellTemplate: {
        templateName: 'flatSheetPriceTemplate',
        component: FlatSheetPriceCellTemplateComponent
      },
    })
  }

  private getWeightsCaption() {
    const weightUnitSymbol = this.isMetric ? this.translocoService.translate(`${featureScopeName}.materials.units.kilogram`)
      : this.translocoService.translate(`${featureScopeName}.materials.units.pound`);
    const areaUnitSymbol = this.isMetric ? this.translocoService.translate(`${featureScopeName}.materials.units.squareMeter`)
      : this.translocoService.translate(`${featureScopeName}.materials.units.squareFoot`);

    const caption = this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.weight`) + ' ' + `(${weightUnitSymbol}/${areaUnitSymbol})`;
    return caption;
  }

  private getFlatSheetPriceCaption() {

    const weightUnitSymbol = this.isMetric ? this.translocoService.translate(`${featureScopeName}.materials.units.kilogram`)
      : this.translocoService.translate(`${featureScopeName}.materials.units.pound`);

    const caption = this.translocoService.translate(`${featureScopeName}.materials.gaugesGrid.flatSheetPrice`)
      + ' ' + `(${this.currency}/${weightUnitSymbol})`;
    return caption;
  }

  private getWeightEditorOptions() {
    return {
      format: '#,##0.#####',
      mode: 'number',
      precision: 5,
      min: 0,
      max: 999999.99999,
      pattern: '[^-]+',
      onChange: this.truncateValue,
      onInitialized: (event) => this.updateInitialValue(event, MaterialDetailsUtils.transformKgToLbWeightFactor)
    };
  }

  private getFlatSheetPriceEditorOptions() {
    return {
      format: '#,##0.####',
      mode: 'number',
      precision: 5,
      min: 0,
      max: 999999.9999,
      pattern: '[^-]+',
      onChange: this.truncateValue,
      onInitialized: (event) => this.updateInitialValue(event, MaterialDetailsUtils.transformKgToLbCurrencyFactor)
    };
  }

  public truncateValue(event) {
    const stringParts = String(event.event.target.value).split('.');
    stringParts[0] = stringParts[0].replace(/\,+/g, '').slice(0, 6);
    event.event.target.value = stringParts.join('.');
  };

  public updateInitialValue(event, tranformFactor) {
    let newV = event.component.option("value");
    event.component.option("value", MaterialDetailsUtils.convertMetricToImperial(this.translocoLocaleService, newV, tranformFactor, this.isMetric));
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
}
