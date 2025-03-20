import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { WBSGridExtensionMethods } from '../../configuration/wbs-grid-extension-methods';

@Component({
  selector: 'mep-wbs-audit-trail-extended-cell-template',
  templateUrl: './wbs-audit-trail-extended-cell-template.component.html',
  styleUrls: ['./wbs-audit-trail-extended-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class WbsAuditTrailExtendedCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: WBSGridExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
