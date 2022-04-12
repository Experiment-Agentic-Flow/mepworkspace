import { Component, Input } from '@angular/core';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-count-length-cell-template',
  templateUrl: './count-length-cell-template.component.html',
  styleUrls: ['./count-length-cell-template.component.scss'],
})
export class CountLengthCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  isReadOnlyCell = true;

  constructor() {
    super();
  }

  getCellText(cellData) {
    let quantityToDisplay = null;
    const measureType = cellData.data.measureType;
    const assemblyType = cellData.data.assemblyType;
    const columnName = cellData.column.name;
    const quantity = cellData.data.quantity;
    const isWithAnnotation = !!cellData.data.annotationGroupId;
    const assemblyCount = cellData.data.assemblyCount;
    const assemblyLength = cellData.data.assemblyLength;



    // measureType is null for length and count assemblies
    if (measureType == null || assemblyType) {
      if (columnName === 'count' && assemblyCount != 0) {
        quantityToDisplay = assemblyCount;
        this.isReadOnlyCell = false;
      } else if (columnName === 'length' && assemblyLength != 0) {
        quantityToDisplay = assemblyLength;
        this.isReadOnlyCell = false;
      }
    } else if (
      (measureType.toLowerCase() === ItemMeasureType.Count && columnName === 'count') ||
      (measureType.toLowerCase() === ItemMeasureType.Length && columnName === 'length')
    ) {
      quantityToDisplay = quantity;
      this.isReadOnlyCell = false;
    }

    this.isReadOnlyCell = this.isReadOnlyCell || isWithAnnotation;

    if (
      (cellData.data.itemDescription == '2Counted 20A 125V GFCI Receptacle Flush Weatherproof' ||
      cellData.data.itemDescription == 'Counted 20A 125V GFCI Receptacle Flush Weatherproof2') && columnName === 'length')
     {
      console.log('isReadonly=' + this.isReadOnlyCell + ' quantityToDisplay=' + quantityToDisplay);
    }

    return quantityToDisplay;
  }

  showAnnotation(cellData) {
    const measureType = cellData.data.measureType; ;
    const columnName = cellData.column.name;
    const isWithAnnotationGroupId = !!cellData.data.annotationGroupId;
    const assemblyType = cellData.data.assemblyType;
    const assemblyCount = cellData.data.assemblyCount;
    const assemblyLength = cellData.data.assemblyLength;
    let isShowAnnotationEnable = true;

    // measureType is null for length and count assemblies
    if (measureType == null || assemblyType) {
      if (
        ((columnName === 'count' && assemblyLength != 0) || (columnName === 'length' && assemblyCount != 0)) &&
        assemblyType !== AssemblyType.LengthAndCount
      ) {
        isShowAnnotationEnable = false;
      }
    } else if (
      (measureType.toLowerCase() === ItemMeasureType.Count && columnName === 'length') ||
      (measureType.toLowerCase() === ItemMeasureType.Length && columnName === 'count')
    ) {
      isShowAnnotationEnable = false;
    }

    return isShowAnnotationEnable && isWithAnnotationGroupId;
  }
}
