import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-wbs-extended-cell-template',
  templateUrl: './wbs-extended-cell-template.component.html',
  styleUrls: ['./wbs-extended-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class WbsExtendedCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
