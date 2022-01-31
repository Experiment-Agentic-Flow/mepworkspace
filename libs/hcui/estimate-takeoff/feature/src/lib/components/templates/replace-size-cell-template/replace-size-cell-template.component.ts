import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-replace-size-cell-template',
  templateUrl: './replace-size-cell-template.component.html',
  styleUrls: ['./replace-size-cell-template.component.scss'],
})
export class ReplaceSizeCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private translocoService: TranslocoService) {
    super();
  }

  getName(lineItem) {
    if (lineItem.id != null)
      return lineItem.sizeString
        ? lineItem.sizeString
        : this.translocoService.translate('estimateTakeoff.replaceItem.selectSizePlaceholder');
    else return null;
  }
}
