import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-show-hide-previous-versions-cell-template',
  styleUrls: ['./show-hide-previous-versions-cell-template.component.scss'],
  templateUrl: './show-hide-previous-versions-cell-template.component.html',
  //changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class ShowHidePreviousVersionsCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}