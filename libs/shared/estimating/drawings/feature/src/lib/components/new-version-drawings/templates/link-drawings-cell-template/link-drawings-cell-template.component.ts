import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { NewVersionDrawingsGridExtensionMethods } from '../../configuration/new-version-drawings-grid-extension-methods';

@Component({
  selector: 'mep-link-drawings-cell-template',
  templateUrl: './link-drawings-cell-template.component.html',
  styleUrls: ['./link-drawings-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LinkDrawingsCellTemplateComponent extends BaseCellTemplateComponent{
  isGroupingApplied = false;
  extensionMethods: NewVersionDrawingsGridExtensionMethods;
  clicked = false;

  linkDrawingsClicked(e) {
    this.clicked = true;
    this.extensionMethods.linkDrawingsClicked({ data: e });
  }
}
