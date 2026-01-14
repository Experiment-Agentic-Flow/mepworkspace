import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcAlertComponent } from '@hcworkspace/fabui-design/ui-components';
import { ParsedFileData } from '../../bom-import.models';

/**
 * Step 2: Preview data step for BOM import wizard.
 * Shows parsed file data in a preview table.
 */
@Component({
  selector: 'fabui-bom-import-preview',
  standalone: true,
  imports: [CommonModule, ModusWcAlertComponent],
  template: `
    @if (parsedData(); as data) {
      <div class="preview-step">
        <modus-wc-alert type="info" [message]="'Found ' + data.rowCount + ' rows and ' + data.columnCount + ' columns'"></modus-wc-alert>
        
        <div class="data-preview">
          <h4>Data Preview (first 10 rows)</h4>
          <div class="table-scroll">
            <table class="preview-table">
              <thead>
                <tr>
                  @for (header of data.headers; track header) {
                    <th>{{ header }}</th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (row of data.preview; track $index) {
                  <tr>
                    @for (cell of row; track $index) {
                      <td>{{ cell }}</td>
                    }
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    }
  `,
  styleUrl: '../../bom-import-wizard.component.scss'
})
export class BomImportPreviewComponent {
  readonly parsedData = input.required<ParsedFileData | null>();
}
