import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TypicalItemsGridExtensionMethods } from '../../configuration/typical-items-grid-extension-methods';
import { DxTemplateModule } from 'devextreme-angular/core';
import { TranslocoModule } from '@ngneat/transloco';
import { AsyncPipe } from '@angular/common';
@Component({
  selector: 'mep-count-length-cell-template',
  standalone: true,
  imports: [DxTemplateModule, TranslocoModule, AsyncPipe],
  templateUrl: './count-length-cell-template.component.html',
  styleUrls: ['./count-length-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CountLengthCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: TypicalItemsGridExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

}
