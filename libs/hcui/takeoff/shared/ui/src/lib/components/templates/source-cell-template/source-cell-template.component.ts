import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { DxTemplateModule } from 'devextreme-angular';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { featureScopeFactory } from '../../../transloco.scope';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'sourceTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div *transloco="let t; read: 'source'">
        {{ t(cell.value) }}
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [DxTemplateModule, TranslocoModule],
  providers: [{ provide: TRANSLOCO_SCOPE, useFactory: featureScopeFactory, multi: true }],
})
export class SourceCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods!: MEPExtensionMethods;
  @Input() isGroupingApplied!: boolean;
}
