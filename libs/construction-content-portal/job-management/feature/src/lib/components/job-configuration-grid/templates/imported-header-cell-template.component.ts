import { Component } from '@angular/core';

@Component({
  selector: 'mep-imported-header-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'importedHeaderTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
      >
      <div class="imported-header">
        {{ cell.data.importedFileHeader }} <br>
        <span class="imported-header-value">{{ cell.data.sampleValue }}</span>
      </div>
    </div>
  `,
})
export class ImportedHeaderCellTemplateComponent {
  constructor() {}
}