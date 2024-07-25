import { AsyncPipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslocoModule } from '@ngneat/transloco';
import { DxTemplateModule } from 'devextreme-angular/core';
import { TypicalItemsGridExtensionMethods } from '../../configuration/typical-items-grid-extension-methods';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

@Component({
  selector: 'mep-count-length-cell-template',
  standalone: true,
  imports: [DxTemplateModule, TranslocoModule, TranslocoLocaleModule, AsyncPipe],
  templateUrl: './count-length-cell-template.component.html',
  styleUrl: './count-length-cell-template.component.scss'
})
export class CountLengthCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: TypicalItemsGridExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }
}
