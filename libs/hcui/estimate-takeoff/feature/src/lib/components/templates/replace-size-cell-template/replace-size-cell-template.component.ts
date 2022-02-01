import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-replace-size-cell-template',
  templateUrl: './replace-size-cell-template.component.html',
  styleUrls: ['./replace-size-cell-template.component.scss'],
})
export class ReplaceSizeCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }
}
