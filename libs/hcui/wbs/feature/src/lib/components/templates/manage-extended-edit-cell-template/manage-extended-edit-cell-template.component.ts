import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxiConstantLineComponent } from 'devextreme-angular/ui/nested';

@Component({
  selector: 'mep-manage-extended-edit-cell-template',
  templateUrl: './manage-extended-edit-cell-template.component.html',
  styleUrls: ['./manage-extended-edit-cell-template.component.scss'],
})
export class ManageExtendedEditCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
    console.log("edit template is used");
  }
}
