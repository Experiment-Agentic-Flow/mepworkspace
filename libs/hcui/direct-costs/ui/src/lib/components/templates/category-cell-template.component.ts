import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/hcui/shared/ui';

@Component({
  template: `
    <div *transloco="let t; read: 'directCosts'">
      <div
        class="category-template"
        *dxTemplate="let cell of 'categoryTemplate'"
        [attr.data-test-row]="cell.rowIndex"
        [attr.data-test-field]="cell.column.dataField"
      >
        {{ t('categories.' + cell.text[0].toLowerCase() + cell.text.slice(1)) }}
      </div>
    </div>
  `,
  styleUrls: ['./category-cell-template.component.scss'],
})
export class CategoryCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
