import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-bom-componentid-grouping-template',
  templateUrl: './bom-componentid-grouping-template.component.html',
  styleUrls: ['./bom-componentid-grouping-template.component.scss'],
})
export class BomComponentIdGroupingTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

  displayItemSummary = (rowData) => {
    const item = rowData.data.items ? rowData.data.items[0] : rowData.data.collapsedItems[0];

    return [item.manufacturerName, item.catalogNumber, item.itemDescription, item.itemType].filter(Boolean).join(" / ");
  };
}