import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
  BaseCellTemplateComponent,
  MEPExtensionMethods,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { DxCheckBoxModule, DxTemplateModule } from 'devextreme-angular';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    DxTemplateModule,
    SharedUserInterfaceMepGridModule,
    DxCheckBoxModule
  ],
  template: `
    <input *dxTemplate="let cell of 'quotedItemCellTemplate'"
      class="quoted-item-checkbox"
      type="checkbox"
      [(value)]="cell.isQuotedItem"
      (change)="onCheckboxChange(cell,$event)"
    />
  `,
  styles:[`
    .quoted-item-checkbox {
      margin-top: 6px;
      height: 15px;
      width: 15px;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuotedItemCellTemplate extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  public onCheckboxChange(cell: any, event: any): void {
    // if (event.value) {
    //   cell.component.selectRows([cell.key], true);
    // } else {
    //   cell.component.deselectRows([cell.key]);
    // }
  }

}
