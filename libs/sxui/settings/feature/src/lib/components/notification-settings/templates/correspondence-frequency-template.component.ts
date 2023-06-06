import { Component, OnInit } from '@angular/core';
import mockData from './../../../assets/json/mockdata.json';
@Component({
  selector: 'mep-correspondence-frequency-template',
  template: `<div
    *dxTemplate="let cell of 'correspondenceFrequencyTemplate'"
    [attr.data-test-row]="cell.rowIndex"
    [attr.data-test-field]="cell.column.dataField"
  >
    <div id="frequencySelectBox" *transloco="let t; read: 'settings.settings'">
      <dx-select-box
        [inputAttr]="{ id: 'correspondenceFrequency'}"
        [disabled]="!cell.data.typeValue"
        [dataSource]="frequencyData"
        displayExpr="frequency"
        valueExpr="id"
        placeholder="{{t('select')}}"
      ></dx-select-box>
    </div>
  </div>`,
})

export class CorrespondenceFrequencyTemplateComponent implements OnInit {
  frequencyData = mockData.frequencyMockData;
  ngOnInit(): void {
  }
}
