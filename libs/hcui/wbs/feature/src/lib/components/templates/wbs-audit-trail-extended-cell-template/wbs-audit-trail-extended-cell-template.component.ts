import { Component, Input } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { WBSGridExtensionMethods } from '../../configuration/wbs-grid-extension-methods';

@Component({
  selector: 'mep-wbs-audit-trail-extended-cell-template',
  templateUrl: './wbs-audit-trail-extended-cell-template.component.html',
  styleUrls: ['./wbs-audit-trail-extended-cell-template.component.scss'],
})
export class WbsAuditTrailExtendedCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: WBSGridExtensionMethods;
  @Input() isGroupingApplied: boolean;

  getNodeName(cell: { column: { dataField: any }; data: EstimateLineItem }) {
    const dataFieldName = cell.column.dataField;
    return cell.data[dataFieldName];
  }

  getColor(cell) {
    const { color } = this.extensionMethods.loadWbsLookUpData(cell);
    return color;
  }
}
