import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-status-cell-template',
  templateUrl: './status-cell-template.component.html',
  styleUrls: ['./status-cell-template.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }
}