import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { VersionDrawingsLinkedGridExtensionMethods } from '../../configuration/version-drawings-linked-grid-extension-methods';

@Component({
  selector: 'mep-link-drawings-cell-template',
  templateUrl: './linked-drawings-cell-template.component.html',
  styleUrls: ['./linked-drawings-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class LinkedDrawingsCellTemplateComponent extends BaseCellTemplateComponent {
  isGroupingApplied = false;
  extensionMethods: VersionDrawingsLinkedGridExtensionMethods;
}
