import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from '@angular/core';
import { GaugeCellTemplateComponent } from '../templates/gauge-cell-template.component';
import { GaugeEditCellTemplateComponent } from '../templates/gauge-edit-cell-template.component';
import { featureScopeName } from '../../../transloco.scope';
import { DimensionCellTemplateComponent } from '../templates/dimension-cell-template.component';

@Injectable()
export class PressureClassesGridColumnDefinition {

  isMetric = false;

  constructor(private translocoService: TranslocoService) { }

  get gauge() {
    return createColumnOptions({
      alignment: 'right',
      allowResizing: true,
      allowReordering: false,
      allowEditing: false,
      caption: this.getGaugeCaption(),
      dataField: 'gauges',
      name: 'gauge',
      // showEditorAlways: true,
      //editorOptions: this.getEditorOptions(),
      customCellTemplate: {
        templateName: 'gaugeTemplate',
        component: GaugeCellTemplateComponent
      },
      // customEditCellTemplate: {
      //   templateName: 'gaugeTemplate',
      //   component: GaugeCellTemplateComponent
      // }
    })
  }

  get dimension() {
    return createColumnOptions({
      alignment: 'right',
      allowResizing: true,
      allowReordering: false,
      allowEditing: true,
      caption: this.getDimensionCaption(),
      dataField: 'dimension',
      name: 'cost',
      editorOptions: this.getEditorOptions(),
      customCellTemplate: {
        templateName: 'dimensionTemplate',
        component: DimensionCellTemplateComponent
      },
    })
  }

  private getGaugeCaption() {
    return 'gauge';
    const gaugeUnitSymbol = this.isMetric ? this.translocoService.translate(`${featureScopeName}.materials.units.kilogram`)
      : this.translocoService.translate(`${featureScopeName}.materials.units.pound`);
    const areaUnitSymbol = this.isMetric ? this.translocoService.translate(`${featureScopeName}.materials.units.squareMeter`)
      : this.translocoService.translate(`${featureScopeName}.materials.units.squareFoot`);

    const caption = this.translocoService.translate(`${featureScopeName}.materials.PressureClassesGrid.gauge`) + ' ' + `(${gaugeUnitSymbol}/${areaUnitSymbol})`;
    return caption;
  }

  private getDimensionCaption() {
    return 'dimension';
    const currencySymbol = '$';
    const gaugeUnitSymbol = this.isMetric ? this.translocoService.translate(`${featureScopeName}.materials.units.kilogram`)
      : this.translocoService.translate(`${featureScopeName}.materials.units.pound`);

    const caption = this.translocoService.translate(`${featureScopeName}.materials.PressureClassesGrid.dimension`)
      + ' ' + `(${currencySymbol}/${gaugeUnitSymbol})`;
    return caption;
  }

  private getEditorOptions() {
    return {
      format: '#,##0.####',
      mode: 'number',
      precision: 4,
      min: 0,
      pattern:'[^-]+',
      onChange: this.truncateValue,
    };
  }

  public truncateValue(event) {
    const stringParts = String(event.event.target.value).split('.');
    stringParts[0] = stringParts[0].replace(/\,+/g, '').slice(0,6);
    event.event.target.value = stringParts.join('.');
  };
}
