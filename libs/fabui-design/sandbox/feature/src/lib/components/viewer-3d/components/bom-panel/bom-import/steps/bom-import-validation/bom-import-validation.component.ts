import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcCheckboxComponent, ModusWcAlertComponent } from '@hcworkspace/fabui-design/ui-components';
import { ValidationResult } from '../../bom-import.models';

/**
 * Step 4: Validation results step for BOM import wizard.
 * Shows validation summary, errors, warnings, and preview of valid items.
 */
@Component({
  selector: 'fabui-bom-import-validation',
  standalone: true,
  imports: [CommonModule, ModusWcAlertComponent, ModusWcCheckboxComponent],
  template: `
    @if (validationResult(); as result) {
      <div class="validation-step">
        <div class="validation-summary">
          <div class="summary-card" [class.success]="result.isValid">
            <i class="modus-icons">{{ result.isValid ? 'check_circle' : 'error' }}</i>
            <div class="summary-content">
              <h3>{{ result.isValid ? 'Validation Passed' : 'Validation Issues Found' }}</h3>
              <p>{{ result.validRows }} of {{ result.totalRows }} rows are valid</p>
            </div>
          </div>

          <div class="summary-stats">
            <div class="stat">
              <span class="stat-label">Total Rows:</span>
              <span class="stat-value">{{ result.totalRows }}</span>
            </div>
            <div class="stat success">
              <span class="stat-label">Valid:</span>
              <span class="stat-value">{{ result.validRows }}</span>
            </div>
            <div class="stat error">
              <span class="stat-label">Invalid:</span>
              <span class="stat-value">{{ result.invalidRows }}</span>
            </div>
            <div class="stat warning">
              <span class="stat-label">Warnings:</span>
              <span class="stat-value">{{ result.warnings.length }}</span>
            </div>
          </div>
        </div>

        @if (result.errors.length > 0) {
          <div class="validation-errors">
            <h4>Errors ({{ result.errors.length }})</h4>
            <div class="error-list">
              @for (error of result.errors.slice(0, 20); track $index) {
                <div class="error-item">
                  <i class="modus-icons">error</i>
                  <div class="error-content">
                    <strong>Row {{ error.row }}@if (error.field) {<span> - {{ error.field }}</span>}</strong>
                    <p>{{ error.message }}</p>
                  </div>
                </div>
              }
              @if (result.errors.length > 20) {
                <p class="more-errors">... and {{ result.errors.length - 20 }} more errors</p>
              }
            </div>

            <div class="error-options">
              <modus-wc-checkbox
                label="Skip rows with errors and import valid rows only"
                [attr.checked]="skipErrors() ? '' : null"
                (checkboxChange)="onSkipErrorsChange($event)">
              </modus-wc-checkbox>
            </div>
          </div>
        }

        @if (result.warnings.length > 0) {
          <div class="validation-warnings">
            <h4>Warnings ({{ result.warnings.length }})</h4>
            <div class="warning-list">
              @for (warning of result.warnings.slice(0, 10); track $index) {
                <div class="warning-item">
                  <i class="modus-icons">warning</i>
                  <div class="warning-content">
                    <strong>Row {{ warning.row }}</strong>
                    <p>{{ warning.message }}</p>
                  </div>
                </div>
              }
            </div>
          </div>
        }

        @if (result.previewItems.length > 0) {
          <div class="preview-items">
            <h4>Preview of Valid Items</h4>
            <div class="table-scroll">
              <table class="preview-table">
                <thead>
                  <tr>
                    <th>Part Number</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Quantity</th>
                    <th>Size</th>
                  </tr>
                </thead>
                <tbody>
                  @for (item of result.previewItems; track item.id) {
                    <tr>
                      <td>{{ item.partNumber }}</td>
                      <td>{{ item.name }}</td>
                      <td>{{ item.category }}</td>
                      <td>{{ item.quantity }}</td>
                      <td>{{ item.size || '-' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      </div>
    }
  `,
  styleUrl: '../../bom-import-wizard.component.scss'
})
export class BomImportValidationComponent {
  readonly validationResult = input.required<ValidationResult | null>();
  readonly initialSkipErrors = input(true);

  readonly skipErrorsChanged = output<boolean>();

  readonly skipErrors = signal(true);

  constructor() {
    this.skipErrors.set(this.initialSkipErrors());
  }

  onSkipErrorsChange(event: any): void {
    const checked = event.detail ?? event.target?.checked ?? true;
    this.skipErrors.set(checked);
    this.skipErrorsChanged.emit(checked);
  }
}
