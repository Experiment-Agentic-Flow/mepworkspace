import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'alternates-grouping-template',
  templateUrl: './alternates-grouping-template.component.html',
  styleUrls: ['./alternates-grouping-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AlternatesGroupingTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoService: TranslocoService) {
    super();
  }

  displayItemSummary = (rowData) => {
    const item = rowData.data.items ? rowData.data.items[0] : { groupAlternate: rowData.key[0] };

    return item.groupAlternate
      ? [item.groupAlternate]
      : this.translocoService.translateObject('distributorPricing.notAlternate');
  };
}
