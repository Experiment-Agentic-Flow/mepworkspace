import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-count-length-edit-cell-template',
  templateUrl: './count-length-edit-cell-template.component.html',
  styleUrls: ['./count-length-edit-cell-template.component.scss']
})

export class CountLengthEditCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  isReadOnlyCell: boolean;

  constructor() {
    super();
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
