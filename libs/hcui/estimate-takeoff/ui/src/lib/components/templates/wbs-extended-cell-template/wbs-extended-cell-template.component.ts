import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-wbs-extended-cell-template',
  templateUrl: './wbs-extended-cell-template.component.html',
  styleUrls: ['./wbs-extended-cell-template.component.scss'],
})
export class WbsExtendedCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  displayTagBasedOnCategory(cell: { column: { dataField: any }; data: { [x: string]: any } }) {
    const dataFieldName = cell.column.dataField;
    return cell.data[dataFieldName];
  }
}
