import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

@Component({
  selector: 'mep-gauge-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'gaugeTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <!-- {{ logData(cell) }} -->
      <!-- {{ logData(cell.data) }} -->
      <!-- {{ logData(cell.data) }} -->
      <!-- {{ cell.data[cell.column.dataField][0].gaugeNumber }} -->
      <!-- <dxo-lookup [dataSource]="cell.data[cell.column.dataField]"
        displayExpr="[0].gaugeNumber"
        valueExpr="[0].gaugeNumber" >
      </dxo-lookup> -->
      <!-- {{ cell.data[cell.column.dataField][0].gaugeNumber }}
      <dxo-lookup [dataSource]="getDataSource()"
        displayExpr="gaugeNumber"
        valueExpr="gaugeNumber" >
      </dxo-lookup> -->
      <ng-select
      [searchable]="true"
      [clearable]="false"
      bindLabel="gaugeNumber"
      bindValue="gaugeNumber"
      name="selectGauge"
      appendTo="body"
      class="select-gauge"
      [items]="cell.data[cell.column.dataField]"
      [(ngModel)]="cell.data.gauge"
    >
    <!-- [(ngModel)]="cell.data[cell.column.dataField]" -->
      <!-- <ng-option [value]="metal.metalId" *ngFor="let metal of metals">
        <span id="{{ metal.metalId }}">
          {{ metal.name }}
        </span>
      </ng-option> -->
    </ng-select>
    </div>
  `,
})
export class GaugeCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoLocaleService: TranslocoLocaleService) {
    super();
  }

  private logData(data) {
    console.log('logData', data);
  }

  private getDataSource() {
    return [
      {
          "gaugeId": "gauge68Id",
          "metalId": "GalvanizedSteel",
          "gaugeNumber": "28",
          "cost": null,
          "weight": 5
      },
      {
          "gaugeId": "gauge69Id",
          "metalId": "GalvanizedSteel",
          "gaugeNumber": "26",
          "cost": null,
          "weight": 6
      },
      {
          "gaugeId": "gauge70Id",
          "metalId": "GalvanizedSteel",
          "gaugeNumber": "24",
          "cost": null,
          "weight": 7
      },
      {
          "gaugeId": "gauge71Id",
          "metalId": "GalvanizedSteel",
          "gaugeNumber": "22",
          "cost": null,
          "weight": 5
      },
      {
          "gaugeId": "gauge72Id",
          "metalId": "GalvanizedSteel",
          "gaugeNumber": "20",
          "cost": null,
          "weight": 6
      },
      {
          "gaugeId": "gauge73Id",
          "metalId": "GalvanizedSteel",
          "gaugeNumber": "18",
          "cost": null,
          "weight": 7
      },
      {
          "gaugeId": "gauge74Id",
          "metalId": "GalvanizedSteel",
          "gaugeNumber": "16",
          "cost": null,
          "weight": 5
      },
      {
          "gaugeId": "gauge75Id",
          "metalId": "GalvanizedSteel",
          "gaugeNumber": "14",
          "cost": null,
          "weight": 6
      },
      {
          "gaugeId": "gauge76Id",
          "metalId": "GalvanizedSteel",
          "gaugeNumber": "12",
          "cost": null,
          "weight": 7
      },
      {
          "gaugeId": "gauge77Id",
          "metalId": "GalvanizedSteel",
          "gaugeNumber": "10",
          "cost": null,
          "weight": 5
      }
  ];
  }

  public formatGauge = (value) => {
    const converted = Number(value);
    return Number.isNaN(converted) ? value : this.translocoLocaleService.localizeNumber(converted, 'decimal',
      this.translocoLocaleService.getLocale(), { maximumFractionDigits: 4 });
  };
}
