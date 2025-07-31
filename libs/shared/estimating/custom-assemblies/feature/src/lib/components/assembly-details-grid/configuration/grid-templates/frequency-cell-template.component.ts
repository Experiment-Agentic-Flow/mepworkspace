import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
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
        }
    ],
    styles: [
        '.left { float: left; width: 80%; text-align: left; }',
        '.right { float: right; width: 20%; text-align: right; }',
    ],
    template: `
    <div
      *dxTemplate="let cell of 'frequencyCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      [title]="cell.text | translocoDecimal: { minimumFractionDigits: 2, maximumFractionDigits: 2 }"
       mepCellNotification
      [notificationOption]="showCellNotification(cell)"
    >
      <div class="left text-truncate">
        {{ cell.text | translocoDecimal: { minimumFractionDigits: 2, maximumFractionDigits: 2 } }}
      </div>
    </div>
  `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class FrequencyCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
