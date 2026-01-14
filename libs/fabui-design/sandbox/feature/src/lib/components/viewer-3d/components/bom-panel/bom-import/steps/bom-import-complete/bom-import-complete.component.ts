import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcAlertComponent } from '@hcworkspace/fabui-design/ui-components';
import { ImportResult } from '../../bom-import.models';

/**
 * Step 6: Import complete step for BOM import wizard.
 * Shows the final result summary after import execution.
 */
@Component({
  selector: 'fabui-bom-import-complete',
  standalone: true,
  imports: [CommonModule, ModusWcAlertComponent],
  template: `
    @if (importResult(); as result) {
      <div class="complete-step">
        <div class="success-icon">
          <i class="modus-icons">check_circle</i>
        </div>
        <h3>Import Complete!</h3>
        
        <div class="result-summary">
          <div class="result-stat success">
            <span class="stat-label">Items Imported:</span>
            <span class="stat-value">{{ result.itemsImported }}</span>
          </div>
          @if (result.itemsSkipped > 0) {
            <div class="result-stat warning">
              <span class="stat-label">Items Skipped:</span>
              <span class="stat-value">{{ result.itemsSkipped }}</span>
            </div>
          }
          <div class="result-stat">
            <span class="stat-label">Duration:</span>
            <span class="stat-value">{{ result.duration.toFixed(0) }}ms</span>
          </div>
        </div>

        @if (result.errors.length > 0) {
          <modus-wc-alert type="warning" [message]="result.itemsSkipped + ' rows were skipped due to errors'"></modus-wc-alert>
        }
      </div>
    }
  `,
  styleUrl: '../../bom-import-wizard.component.scss'
})
export class BomImportCompleteComponent {
  readonly importResult = input.required<ImportResult | null>();
}
