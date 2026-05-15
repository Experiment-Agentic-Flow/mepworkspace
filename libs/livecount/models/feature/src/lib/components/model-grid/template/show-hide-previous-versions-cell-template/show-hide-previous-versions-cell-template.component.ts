import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxTemplateModule } from 'devextreme-angular';

@Component({
  selector: 'mep-show-hide-previous-versions-cell-template',
  styleUrls: ['./show-hide-previous-versions-cell-template.component.scss'],
  templateUrl: './show-hide-previous-versions-cell-template.component.html',
  imports: [DxTemplateModule, TranslocoDirective],
})
export class ShowHidePreviousVersionsCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
}
