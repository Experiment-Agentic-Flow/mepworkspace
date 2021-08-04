import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  template: `
    <div
      *dxTemplate="let cell of 'itemListQuantityIsTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <div *transloco="let t; read: 'createCustomItem'">
        {{ t(getTranslation(cell.data.quantityIs)) }}
      </div>
    </div>
  `,
})
export class ItemListQuantityIsCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  public getTranslation = (cellValue) => {
    if(cellValue === 0) {
      return 'count-based';
    }
    else if(cellValue === 1) {
      return 'length-based';
    }
    throw new Error('Invalid input: ' + cellValue);
  }
}

