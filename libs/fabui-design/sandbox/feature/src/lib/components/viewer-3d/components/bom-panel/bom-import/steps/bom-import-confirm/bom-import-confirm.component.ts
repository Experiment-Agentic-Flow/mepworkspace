import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcProgressComponent } from '@hcworkspace/fabui-design/ui-components';
import { ParsedFileData, ValidationResult, ColumnMapping } from '../../bom-import.models';

/**
 * Step 5: Confirmation step for BOM import wizard.
 * Shows summary of import settings before execution.
 */
@Component({
  selector: 'fabui-bom-import-confirm',
  standalone: true,
  imports: [CommonModule, ModusWcProgressComponent],
  template: `
    <div class="confirm-step">
      <div class="confirm-icon">
        <i class="modus-icons">assignment</i>
      </div>
      <h3>Ready to Import</h3>
      <p>Please review the import settings before proceeding:</p>

      <div class="confirm-details">
        <div class="detail-row">
          <span class="detail-label">File:</span>
          <span class="detail-value">{{ selectedFile()?.name }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Total Rows:</span>
          <span class="detail-value">{{ parsedData()?.rowCount }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Valid Rows:</span>
          <span class="detail-value">{{ validationResult()?.validRows }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Skip Errors:</span>
          <span class="detail-value">{{ skipErrors() ? 'Yes' : 'No' }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Mapped Columns:</span>
          <span class="detail-value">{{ columnMappings().length }}</span>
        </div>
      </div>

      @if (processing()) {
        <div class="importing-status">
          <modus-wc-progress [attr.text]="'Importing...'"></modus-wc-progress>
        </div>
      }
    </div>
  `,
  styleUrl: '../../bom-import-wizard.component.scss'
})
export class BomImportConfirmComponent {
  readonly selectedFile = input.required<File | null>();
  readonly parsedData = input.required<ParsedFileData | null>();
  readonly validationResult = input.required<ValidationResult | null>();
  readonly columnMappings = input.required<ColumnMapping[]>();
  readonly skipErrors = input(true);
  readonly processing = input(false);
}
