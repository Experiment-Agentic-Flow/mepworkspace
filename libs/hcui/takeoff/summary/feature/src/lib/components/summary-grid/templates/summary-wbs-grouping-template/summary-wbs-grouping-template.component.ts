import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-summary-wbs-grouping-template',
  templateUrl: './summary-wbs-grouping-template.component.html',
  styleUrls: ['./summary-wbs-grouping-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class SummaryWbsGroupingTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
