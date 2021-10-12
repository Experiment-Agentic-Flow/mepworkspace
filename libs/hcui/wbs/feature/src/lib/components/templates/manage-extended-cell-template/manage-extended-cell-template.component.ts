import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-manage-extended-cell-template',
  templateUrl: './manage-extended-cell-template.component.html',
  styleUrls: ['./manage-extended-cell-template.component.scss'],
})
export class ManageExtendedCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
  wbsValid: any = {};
  error = "";

  constructor(private translocoService: TranslocoService) {
    super();
  }

}
