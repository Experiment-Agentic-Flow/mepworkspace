import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { featureScopeName } from '../../../../transloco.scope';

@Component({
  selector: 'mep-name-not-detected-notification-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'nameNotDetectedNotificationCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.name"
      [title]="cell.value"
    >
      <div class="text-truncate" *ngIf="!!cell.value">{{ cell.value }}</div>
      <div *ngIf="!cell.value" style="color:red">
        <img src="/assets/estimation/images/auto-rename-name-not-detected.svg" />&nbsp;
        {{ '${featureScopeName}.drawingsRenameReview.grid.nameNotDetected' | transloco }}
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NameNotDetectedNotificationCellTemplate extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
