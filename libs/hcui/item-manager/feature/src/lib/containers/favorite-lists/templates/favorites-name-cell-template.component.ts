import { Component } from '@angular/core';

@Component({
  selector: 'mep-favorites-name-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'favoritesNameCellTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      [attr.data-seeded]="cell.data.isSeedData"
      class="text-truncate"
      [title]="cell.text"
    >
      {{ cell.text }}
    </div>
  `,
})
export class FavoritesNameCellTemplateComponent {}
