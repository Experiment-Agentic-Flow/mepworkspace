import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcSelectComponent, ModusWcCheckboxComponent } from '@hcworkspace/fabui-design/ui-components';

/**
 * Step 1: Upload file step for BOM import wizard.
 * Handles file selection and import options (headers, delimiter).
 */
@Component({
  selector: 'fabui-bom-import-upload',
  standalone: true,
  imports: [CommonModule, ModusWcCheckboxComponent, ModusWcSelectComponent],
  template: `
    <div class="upload-step">
      <div class="upload-area" 
           [class.has-file]="selectedFile()"
           (click)="fileInput.click()">
        <i class="modus-icons">upload_file</i>
        @if (selectedFile(); as file) {
          <div class="file-info">
            <p class="file-name">{{ file.name }}</p>
            <p class="file-size">{{ formatFileSize(file.size) }}</p>
          </div>
        } @else {
          <p class="upload-text">Click to select a CSV or Excel file</p>
          <p class="upload-hint">Supported formats: .csv, .xlsx (up to 10MB)</p>
        }
        <input #fileInput
               type="file"
               accept=".csv,.xlsx,.xls"
               style="display: none"
               (change)="onFileSelected($event)">
      </div>

      <div class="upload-options">
        <h4>Import Options</h4>
        
        <div class="option-row">
          <modus-wc-checkbox
            label="First row contains headers"
            [attr.checked]="hasHeaders() ? '' : null"
            (checkboxChange)="onHasHeadersChange($event)">
          </modus-wc-checkbox>
        </div>

        <div class="option-row">
          <modus-wc-select
            id="csv-delimiter"
            label="CSV Delimiter"
            [options]="delimiterOptions"
            [value]="delimiter()"
            (inputChange)="onDelimiterChange($event)">
          </modus-wc-select>
        </div>
      </div>
    </div>
  `,
  styleUrl: '../../bom-import-wizard.component.scss'
})
export class BomImportUploadComponent {
  // Inputs from parent
  readonly initialHasHeaders = input(true);
  readonly initialDelimiter = input(',');

  // Outputs to parent
  readonly fileSelected = output<File>();
  readonly hasHeadersChanged = output<boolean>();
  readonly delimiterChanged = output<string>();

  // Local state
  readonly selectedFile = signal<File | null>(null);
  readonly hasHeaders = signal(true);
  readonly delimiter = signal(',');

  // Modus select options
  readonly delimiterOptions = [
    { value: ',', label: 'Comma (,)' },
    { value: ';', label: 'Semicolon (;)' },
    { value: '\t', label: 'Tab' },
    { value: '|', label: 'Pipe (|)' }
  ];

  constructor() {
    // Sync initial values
    this.hasHeaders.set(this.initialHasHeaders());
    this.delimiter.set(this.initialDelimiter());
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      this.selectedFile.set(file);
      this.fileSelected.emit(file);
    }
  }

  onHasHeadersChange(event: any): void {
    const checked = event.detail ?? event.target?.checked ?? true;
    this.hasHeaders.set(checked);
    this.hasHeadersChanged.emit(checked);
  }

  onDelimiterChange(event: any): void {
    const value = event.target?.value ?? event.detail?.value ?? event.detail ?? ',';
    this.delimiter.set(value);
    this.delimiterChanged.emit(value);
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }
}
