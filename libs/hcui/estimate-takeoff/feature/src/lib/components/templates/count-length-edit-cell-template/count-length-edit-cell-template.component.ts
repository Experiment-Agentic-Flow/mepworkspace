import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { Component, OnInit } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-count-length-edit-cell-template',
  templateUrl: './count-length-edit-cell-template.component.html',
  styleUrls: ['./count-length-edit-cell-template.component.scss']
})

export class CountLengthEditCellTemplateComponent extends BaseCellTemplateComponent implements OnInit {
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean;

  isReadOnlyCell: boolean;

  constructor() {
    super();
  }

  ngOnInit(): void {
  }
  
  getCellText(cellData) {
    let quantityToDisplay = null;
    this.isReadOnlyCell = true;
    const measureType = cellData.data.measureType;
    const assemblyType = cellData.data.assemblyType;
    const columnName = cellData.column.name;
    const quantity = cellData.data.quantity;
    const isWithAnnotation = !!cellData.data.annotationGroupId;
    const assemblyCount = cellData.data.assemblyCount;
    const assemblyLength = cellData.data.assemblyLength;

    // measureType is null for length and count assemblies
    if (measureType == null || assemblyType) {
      if (columnName === 'count' && assemblyCount !== 0) {
        quantityToDisplay = assemblyCount;
        this.isReadOnlyCell = false;
      } else if (columnName === 'length' && assemblyLength !== 0) {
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

    return quantityToDisplay;
  }

  onDataChange($event, cellInfo){
    cellInfo.setValue($event.value);
  }

  showAnnotation(cellData) {
    const measureType = cellData.data.measureType;
    const columnName = cellData.column.name;
    const isWithAnnotationGroupId = !!cellData.data.annotationGroupId;
    const assemblyType = cellData.data.assemblyType;
    const assemblyCount = cellData.data.assemblyCount;
    const assemblyLength = cellData.data.assemblyLength;
    let isShowAnnotationEnable = true;

    if (cellData.data.isAssembly && assemblyType) {
      if (
        ((columnName === 'count' && assemblyLength !== 0) || (columnName === 'length' && assemblyCount != 0)) &&
        assemblyType !== AssemblyType.LengthAndCount
      ) {
        isShowAnnotationEnable = false;
      }
    } else if (
      (measureType?.toLowerCase() === ItemMeasureType.Count && columnName === 'length') ||
      (measureType?.toLowerCase() === ItemMeasureType.Length && columnName === 'count')
    ) {
      isShowAnnotationEnable = false;
    }

    return isShowAnnotationEnable && isWithAnnotationGroupId;
  }
}
