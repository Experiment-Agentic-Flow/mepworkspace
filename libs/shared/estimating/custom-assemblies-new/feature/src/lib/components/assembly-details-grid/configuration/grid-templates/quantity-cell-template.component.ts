import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxTemplateModule } from 'devextreme-angular';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CommonModule } from '@angular/common';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { featureScopeFactory } from '../../../../transloco.scope';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    DxTemplateModule,
    TranslocoDirective,
    TranslocoLocaleModule,
    AngularSvgIconModule,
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
      *dxTemplate="let cell of 'quantityCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      [title]="cell.text | translocoDecimal: { minimumFractionDigits: 2, maximumFractionDigits: 2 }"
    >
      <div class="left text-truncate">
        {{ cell.text | translocoDecimal: { minimumFractionDigits: 2, maximumFractionDigits: 2 } }}
      </div>
      <div class="right">
        <svg-icon
          *ngIf="cell.data.calculationBase === 'Length'"
          class="svg-icon-length"
          src="assets/shared/images/icon-length.svg"
        ></svg-icon>
        <svg-icon
          *ngIf="cell.data.calculationBase === 'Count'"
          class="svg-icon-count"
          src="assets/shared/images/icon-count.svg"
        ></svg-icon>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuantityCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
