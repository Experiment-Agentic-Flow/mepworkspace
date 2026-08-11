import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoModule } from '@jsverse/transloco';
import { DxTemplateModule } from 'devextreme-angular';

@Component({
  selector: 'mep-show-hide-previous-versions-cell-template',
  styleUrls: ['./show-hide-previous-versions-cell-template.component.scss'],
  templateUrl: './show-hide-previous-versions-cell-template.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [DxTemplateModule, TranslocoModule],
})
export class ShowHidePreviousVersionsCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
}
