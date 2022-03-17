import { Component, Input } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-wbs-audit-trail-extended-cell-template',
  templateUrl: './wbs-audit-trail-extended-cell-template.component.html',
  styleUrls: ['./wbs-audit-trail-extended-cell-template.component.scss'],
})
export class WbsAuditTrailExtendedCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  getNodeName(cell: { column: { dataField: any }; data: EstimateLineItem }) {
    const dataFieldName = cell.column.dataField;
    return cell.data[dataFieldName];
  }

  getColor(cell) {
    const { color } = super.loadCellLookupData(cell);
    return color;
  }
}
