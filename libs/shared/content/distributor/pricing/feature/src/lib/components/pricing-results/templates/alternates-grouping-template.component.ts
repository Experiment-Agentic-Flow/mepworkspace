import { Component, Input } from "@angular/core";
import { DistributorPricingFacade } from "@hcworkspace/shared/content/distributor/pricing/data-access";
import { BaseCellTemplateComponent, MEPExtensionMethods } from "@hcworkspace/shared/user-interface/mep-grid";
import { TranslocoService } from "@ngneat/transloco";
import { take } from "rxjs/operators";

@Component({
  selector: 'alternates-grouping-template',
  templateUrl: './alternates-grouping-template.component.html',
  styleUrls: ['./alternates-grouping-template.component.scss'],
})
export class AlternatesGroupingTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoService: TranslocoService) {
    super();
  }

  displayItemSummary = (rowData) => {
    const item = rowData.data.items ? rowData.data.items[0] : rowData.data.collapsedItems[0];

    return item.groupAlternate ? [item.groupAlternate] : this.translocoService.translateObject('distributorPricing.notAlternate');
  };
}
