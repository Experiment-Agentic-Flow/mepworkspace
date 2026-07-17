import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { VersionDrawingsLinkedGridExtensionMethods } from '../../configuration/version-drawings-linked-grid-extension-methods';

@Component({
  selector: 'mep-unlink-drawings-cell-template',
  templateUrl: './unlink-drawings-cell-template.component.html',
  styleUrls: ['./unlink-drawings-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class UnlinkDrawingsCellTemplateComponent extends BaseCellTemplateComponent {
  isGroupingApplied = false;
  extensionMethods: VersionDrawingsLinkedGridExtensionMethods;

  unlinkDrawingsClicked(e) {
    this.extensionMethods.unlinkDrawingsClicked({ data: e });
  }
}
