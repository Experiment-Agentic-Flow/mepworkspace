import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-wbs-extended-grouping-cell-template',
  templateUrl: './wbs-extended-grouping-cell-template.component.html',
  styleUrls: ['./wbs-extended-grouping-cell-template.component.scss'],
})
export class WbsExtendedGroupingCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoService: TranslocoService) {
    super();
  }

  getTreeName = (rowData) => {
    return rowData.displayValue;
  };
}
