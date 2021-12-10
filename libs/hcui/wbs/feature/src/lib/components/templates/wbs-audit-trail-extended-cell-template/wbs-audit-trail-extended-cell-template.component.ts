import { Component, Input } from '@angular/core';
import { EstimateLineItem, WbsNodeExtended } from '@hcworkspace/data-models/estimate-models';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-wbs-audit-trail-extended-cell-template',
  templateUrl: './wbs-audit-trail-extended-cell-template.component.html',
  styleUrls: ['./wbs-audit-trail-extended-cell-template.component.scss'],
})
export class WbsAuditTrailExtendedCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  getWbsItemData(cell: { column: { dataField: any; }; data: EstimateLineItem; }) {
    const dataFieldName = cell.column.dataField;
    const lineItem = cell.data;
    const wbsMetadata = lineItem.wbsMetadata;
    const treeId = wbsMetadata[dataFieldName].treeId;
    
    //get color using getTreeIdColors selector
    const item = <WbsNodeExtended>{
      color: 'red',
      nodeName: cell.data[dataFieldName]
    };
    return item;
  }
}
