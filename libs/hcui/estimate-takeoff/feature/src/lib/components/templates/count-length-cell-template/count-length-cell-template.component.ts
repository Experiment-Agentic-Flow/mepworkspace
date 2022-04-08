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

  isEmptyCell: boolean;
  
  constructor() {
    super();
  }

  getCellText(cellData) {
    let quantityToDisplay = null;
    const measureType = cellData.data.measureType;
    const columnName = cellData.column.name;
    const quantity = cellData.data.quantity;

    // measureType is null for length and count assemblies
    if (measureType == null) {
      const assemblyCount = cellData.data.assemblyCount;
      const assemblyLength = cellData.data.assemblyLength;
      if (columnName === 'count') {
        quantityToDisplay = assemblyCount;
      }
      if (columnName === 'length') {
        quantityToDisplay = assemblyLength;
      }
    } else if (
      (measureType.toLowerCase() === ItemMeasureType.Count && columnName === 'count') ||
      (measureType.toLowerCase() === ItemMeasureType.Length && columnName === 'length')
    ) {
      quantityToDisplay = quantity;
      this.isEmptyCell = false;
    } else {
      this.isEmptyCell = true;
    }

    return quantityToDisplay;
  }

  showAnnotation(cellData) {
    const measureType = cellData.data.measureType;
    const columnName = cellData.column.name;

    if (
      (measureType.toLowerCase() === ItemMeasureType.Count && columnName === 'length') ||
      (measureType.toLowerCase() === ItemMeasureType.Length && columnName === 'count')
    ) {
      return false;
    }

    return true;
  }
}
