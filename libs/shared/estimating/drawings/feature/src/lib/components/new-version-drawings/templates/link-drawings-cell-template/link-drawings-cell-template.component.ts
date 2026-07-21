import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { NewVersionDrawingsGridExtensionMethods } from '../../configuration/new-version-drawings-grid-extension-methods';

@Component({
  selector: 'mep-link-drawings-cell-template',
  templateUrl: './link-drawings-cell-template.component.html',
  styleUrls: ['./link-drawings-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class LinkDrawingsCellTemplateComponent extends BaseCellTemplateComponent {
  isGroupingApplied = false;
  extensionMethods: NewVersionDrawingsGridExtensionMethods;

  linkDrawingsClicked(e) {
    this.extensionMethods.linkDrawingsClicked({ data: e });
  }
}
