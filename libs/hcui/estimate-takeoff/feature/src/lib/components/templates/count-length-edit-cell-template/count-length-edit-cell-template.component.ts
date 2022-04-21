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
    const { cellText, isReadOnly } = super.loadCellLookupData(cellData);
    this.isReadOnlyCell = isReadOnly;
     return cellText;
  }

  onDataChange($event, cellInfo){
    cellInfo.setValue($event.value);
  }

  showAnnotation(cellData) {
    const { showAnnotationIcon } = super.loadCellLookupData(cellData);
     return showAnnotationIcon;
  }

}
