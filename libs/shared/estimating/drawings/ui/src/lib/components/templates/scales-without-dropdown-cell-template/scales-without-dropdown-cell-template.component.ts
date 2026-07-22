import { ChangeDetectionStrategy, Component, OnInit, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-scales-without-dropdown-cell-template',
  templateUrl: './scales-without-dropdown-cell-template.component.html',
  styleUrls: ['./scales-without-dropdown-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class ScalesWithoutDropdownCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
