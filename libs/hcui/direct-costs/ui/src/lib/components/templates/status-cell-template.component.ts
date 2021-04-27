import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';

@Component({
  template: `
    <div *transloco="let t; read: 'directCosts'">
      <div
        class="status-template"
        *dxTemplate="let cell of 'statusTemplate'"
        [attr.data-test-row]="cell.rowIndex"
        [attr.data-test-field]="cell.column.dataField"
      >
        {{ t('statuses.' + cell.text[0].toLowerCase() + cell.text.slice(1)) }}
      </div>
    </div>
  `,
  styleUrls: ['./status-cell-template.component.scss'],
})
export class StatusCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
