import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
  BaseCellTemplateComponent,
  MEPExtensionMethods,
  SharedUserInterfaceMepGridModule,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { DxTemplateModule } from 'devextreme-angular';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { CommonModule } from '@angular/common';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { featureScopeFactory } from '../../../../transloco.scope';

@Component({
    imports: [
        CommonModule,
        DxTemplateModule,
        TranslocoDirective,
        TranslocoLocaleModule,
        AngularSvgIconModule,
        SharedUserInterfaceMepGridModule,
    ],
    providers: [
        {
            provide: TRANSLOCO_SCOPE,
            useFactory: featureScopeFactory,
            multi: true,
        },
    ],
    template: `
    <div
      *dxTemplate="let cell of 'quantityCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      [title]="cell.text | translocoDecimal: { minimumFractionDigits: 2, maximumFractionDigits: 2 }"
      mepCellNotification
      [notificationOption]="showCellNotification(cell)"
    >
      <div class="row">
        <div class="col text-truncate">
          {{ cell.text | translocoDecimal: { minimumFractionDigits: 2, maximumFractionDigits: 2 } }}
        </div>
        <div class="col-auto">
          <svg-icon
            *ngIf="cell.data.measureType === 'Length'"
            class="svg-icon-length"
            src="assets/shared/images/icon-length.svg"
          ></svg-icon>
          <svg-icon
            *ngIf="cell.data.measureType === 'Count'"
            class="svg-icon-count"
            src="assets/shared/images/icon-count.svg"
          ></svg-icon>
        </div>
      </div>
    </div>
  `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class QuantityCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
