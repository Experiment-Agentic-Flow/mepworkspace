import { Component, Input } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-count-length-cell-template',
  templateUrl: './count-length-cell-template.component.html',
  styleUrls: ['./count-length-cell-template.component.scss'],
})
export class CountLengthCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  quantityToDisplay: number;

  constructor() {
    super();
  }

  getCountOrLength(cellData) {
    this.quantityToDisplay = null;
    const measureType = cellData.data.measureType;
    const columnName = cellData.column.name;
    const quantity = cellData.data.quantity;

    if (measureType === ItemMeasureType.Count && columnName === 'count') {
      this.quantityToDisplay = quantity;
    } else if (measureType === ItemMeasureType.Length && columnName === 'length') {
      this.quantityToDisplay = quantity;
    }

    return this.quantityToDisplay;
  }
}
