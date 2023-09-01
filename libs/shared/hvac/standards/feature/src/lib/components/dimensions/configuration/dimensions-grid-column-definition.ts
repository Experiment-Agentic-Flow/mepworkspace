import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable, OnDestroy } from '@angular/core';
import { featureScopeName } from '../../../transloco.scope';
import { DimensionCellTemplateComponent } from '../templates/dimension-cell-template.component';
import { Subject } from 'rxjs';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { StateService } from '@hcworkspace/shared/hvac/hvac-settings/feature';
import { takeUntil } from 'rxjs/operators';

@Injectable()
export class DimensionsGridColumnDefinition implements OnDestroy {

  private isMetric: boolean;
  private readonly unsubscribe$ = new Subject();

  constructor(private translocoService: TranslocoService, 
     private translocoLocaleService: TranslocoLocaleService,
     private readonly stateService: StateService) {
    this.stateService.userSettings$.pipe(takeUntil(this.unsubscribe$)).subscribe((settings) => {
      this.isMetric = settings['measurementUnit'] === DimensionsGridColumnDefinition.metricScaleUnit;
    });
  }

  shape: string;

  get gauge() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      allowEditing: true,
      caption: this.getGaugeCaption(),
      dataField: 'gauges',
      name: 'gauge',
      dataType: 'string',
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
      editorOptions: this.getDimensionEditorOptions(),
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
      format: '###0',
      pattern: '\d*',
      max: 1000,
      min: 1,
      showSpinButtons: false,
      onKeyDown: (event) => this.dimensionKeyDown(event),
      onEditorPreparing: (event) => this.dimensionEditorPreparing(event),
      onInitialized: (event) => this.updateInitialValue(event, DimensionsGridColumnDefinition.meterToInch)
    };
  }

  getLookupEditorOptions() {
    return {
      ...this.getDefaultEditorOptions(),
      showDataBeforeSearch: true,
      searchTimeout: 0,
      placeholder: '',
    };
  }

  public updateInitialValue(event, transformFactor) {
    let oldValue = event.component.option("value");
    console.log('updateInitialValue', 'oldValue', oldValue);
    console.log('updateInitialValue', 'isMetric', this.isMetric);
    let convertedValue = DimensionsGridColumnDefinition.convertMetricToImperial(this.translocoLocaleService, oldValue, transformFactor, this.isMetric);
    console.log('updateInitialValue', 'convertedValue', convertedValue);
    event.component.option("value", convertedValue);
  }

  dimensionKeyDown(event) {
    // if the 'key' value is longer than 1 character, it is a system key descriptor and should be fine
    if (event.event.key.length > 1) {
      return;
    }

    // if the value has only one character but is not a number, do not allow the keypress to propagate
    const numbers = /[0-9]/;
    if (!numbers.test(event.event.key)) {
      event.event.preventDefault();
    }
  }

  // the value changed event needs to be overwritten to disallow saving empty cells:
  // https://supportcenter.devexpress.com/ticket/details/t537027/dxnumberbox-null-value
  dimensionEditorPreparing(event): void {
    // store the original value changed event so that we can call it later
    const valueChangedEvent = event.editorOptions.onValueChanged;
    event.editorOptions.onValueChanged = function (e) {
      if (e.value === null) {
        e.component.option('value', 1);
      }
      // call the original value changed event
      valueChangedEvent(e);
    }
  }

  static readonly metricScaleUnit = 'MetricScale';

  static readonly inchToMeter = 0.0254;
  static readonly meterToInch = 1 / 0.0254;
  static readonly meterToMilimeter = 1000;

  public static convertMetricToImperial(translocoLocaleService: TranslocoLocaleService, value: any, transformFactor: number, isMetric: boolean): string | number {
      let convertedValue = isMetric ? Number(value) : Number(value) * transformFactor;
      return Number.isNaN(convertedValue) ? value : translocoLocaleService.localizeNumber(convertedValue, 'decimal',
          translocoLocaleService.getLocale(), { maximumFractionDigits: 0, minimumFractionDigits: 0 });
  };

  ngOnDestroy(): void {
    this.unsubscribe$.next(false);
  }
}
