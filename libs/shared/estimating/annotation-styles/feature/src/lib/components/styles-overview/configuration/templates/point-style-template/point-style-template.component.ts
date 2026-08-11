import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  template: `
    <ng-container *dxTemplate="let cell of 'pointStyleTemplate'">
      <mep-point-style-viewer
        style="display: flex; justify-content: center;"
        [attr.data-test-row]="cell.rowIndex"
        [attr.data-test-field]="cell.column.dataField"
        [circleStyle]="cell.data['pointStyle']"
        [symbolPointId]="cell.data['symbolPointId']"
        [radius]="cell.data['pointSize']"
        [strokeWidth]="cell.data['strokeWidth']"
        [strokeColor]="cell.data['pointColor']"
        [fill]="cell.data['fillColor']"
        [width]="38"
        [height]="38"
      ></mep-point-style-viewer>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PointStyleTemplateComponent {}
