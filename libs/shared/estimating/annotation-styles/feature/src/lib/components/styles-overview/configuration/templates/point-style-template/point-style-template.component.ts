import { Component } from '@angular/core';

@Component({
  selector: 'mep-point-style-template',
  template: `
    <div
      *dxTemplate="let cell of 'pointStyleTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div *ngIf="cell.value">
        <mep-point-style-viewer
          [circleStyle]="cell.data['pointStyle']"
          [symbolPointId]="cell.data['symbolPointId']"
          [radius]="cell.data['pointSize']"
          [strokeWidth]="cell.data['strokeWidth']"
          [strokeColor]="cell.data['pointColor']"
          [linePattern]="cell.data['linePattern']"
          [fill]="cell.data['fillColor']"
          [vertexStroke]="cell.data['pointColor']"
        ></mep-point-style-viewer>
      </div>
    </div>
  `,
})
export class PointStyleTemplateComponent {}
