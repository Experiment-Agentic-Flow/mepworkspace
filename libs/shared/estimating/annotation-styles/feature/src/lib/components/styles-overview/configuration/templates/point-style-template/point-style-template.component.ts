import { Component } from '@angular/core';

@Component({
  selector: 'mep-point-style-template',
  template: `
    <div
      *dxTemplate="let cell of 'pointStyleTemplate'"
      style="display: flex; align-items: center; justify-content: center;"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <mep-point-style-viewer
        *ngIf="cell.value"
        style="display: inherit;"
        [circleStyle]="cell.data['pointStyle']"
        [symbolPointId]="cell.data['symbolPointId']"
        [radius]="cell.data['pointSize']"
        [strokeWidth]="cell.data['strokeWidth']"
        [strokeColor]="cell.data['pointColor']"
        [fill]="cell.data['fillColor']"
        [width]="38"
        [height]="38"
      ></mep-point-style-viewer>
    </div>
  `,
  standalone: false
})
export class PointStyleTemplateComponent {}
