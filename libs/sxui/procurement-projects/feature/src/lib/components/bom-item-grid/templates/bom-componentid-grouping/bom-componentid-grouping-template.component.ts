import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-bom-componentid-grouping-template',
  templateUrl: './bom-componentid-grouping-template.component.html',
  styleUrls: ['./bom-componentid-grouping-template.component.scss'],
  standalone: false,
})
export class BomComponentIdGroupingTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoService: TranslocoService) {
    super();
  }

  displayItemSummary = (rowData) => {
    const item = rowData.data.items ? rowData.data.items[0] : rowData.data.collapsedItems[0];

    return this.isEmpty(item?.componentId)
      ? this.translocoService.translateObject('procurementProjects.notMatched')
      : [item.manufacturerName, item.catalogNumber, item.itemDescription, item.itemType].filter(Boolean).join(' / ');
  };

  private isEmpty(value: string) {
    return value === 'MISSING' || value === '' || value === null || value === undefined;
  }
}
