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

  getWbsTagData(cell: { column: { dataField: any }; data: EstimateLineItem }) {
    const { estimateWbsTrees } = super.loadCellLookupData(cell);

    const dataFieldName = cell.column.dataField;
    const lineItemData = cell.data;

    let wbsNodeData = <WbsNodeExtended>{
      nodeName: lineItemData[dataFieldName],
    };

    if (lineItemData.wbsMetadata != null) {
      const categoryId = lineItemData.wbsMetadata[dataFieldName]?.treeId;
      wbsNodeData.color = estimateWbsTrees.find((tree) => tree.id === categoryId)?.color;
    }

    return wbsNodeData;
  }
}
