import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'measureTypeTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      @if (cell.data.measureType) {
        <span>
          <div *transloco="let t; read: 'takeoff'">
            {{ t(getMeasureType(cell.data)) }}
          </div>
        </span>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MeasureTypeCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  getMeasureType(lineItem: EstimateLineItem) {
    return lineItem.measureType === ItemMeasureType.Count ? 'countBased' : 'lengthBased';
  }
}
