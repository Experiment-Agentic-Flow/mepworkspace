import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-manage-extended-wbs-cell-template',
  templateUrl: './manage-extended-wbs-cell-template.component.html',
  styleUrls: ['./manage-extended-wbs-cell-template.component.scss'],
})
export class ManageExtendedWbsCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

}
