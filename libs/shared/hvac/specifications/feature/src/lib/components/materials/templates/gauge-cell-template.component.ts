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
    {{ cell.data[cell.column.dataField] }}
    </div>
  `,
})
export class GaugeCellTemplateComponent  {


  constructor() {  }

 
}