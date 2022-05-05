import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-count-length-cell-template',
  templateUrl: './count-length-cell-template.component.html',
  styleUrls: ['./count-length-cell-template.component.scss'],
})
export class CountLengthCellTemplateComponent extends BaseCellTemplateComponent {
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

  showAnnotation(cellData) {
    const { showAnnotationIcon } = super.loadCellLookupData(cellData);
     return showAnnotationIcon;
  }
}
