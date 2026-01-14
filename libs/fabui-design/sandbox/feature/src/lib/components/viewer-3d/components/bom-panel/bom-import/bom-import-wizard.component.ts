import { Component, Output, EventEmitter, signal, computed, inject, ViewChild, ElementRef, AfterViewInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButton, ModusWcProgress } from '@trimble-oss/moduswebcomponents-angular';
import { BomImportService } from './bom-import.service';
import {
  ImportStep,
  ParsedFileData,
  ColumnMapping,
  ValidationResult,
  ImportResult,
  ColumnPreview
} from './bom-import.models';
import { BOMItem } from '../bom.models';
import {
  BomImportUploadComponent,
  BomImportPreviewComponent,
  BomImportMappingComponent,
  BomImportValidationComponent,
  BomImportConfirmComponent,
  BomImportCompleteComponent
} from './steps';

/**
 * BOM Import Wizard - Parent orchestrator component.
 * Manages wizard flow and delegates step UI to child components.
 */
@Component({
  selector: 'fabui-bom-import-wizard',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [
    CommonModule,
    ModusWcButton,
    ModusWcProgress,
    BomImportUploadComponent,
    BomImportPreviewComponent,
    BomImportMappingComponent,
    BomImportValidationComponent,
    BomImportConfirmComponent,
    BomImportCompleteComponent,
  ],
  templateUrl: './bom-import-wizard.component.html',
  styleUrls: ['./bom-import-wizard.component.scss']
})
export class BomImportWizardComponent implements AfterViewInit {
  private importService = inject(BomImportService);

  @ViewChild('importModal') modalElement!: ElementRef<HTMLElement>;
  @Output() importComplete = new EventEmitter<BOMItem[]>();
  @Output() cancelled = new EventEmitter<void>();

  // Wizard State
  readonly isOpen = signal(false);
  readonly currentStep = signal<ImportStep>('upload');
  readonly processing = signal(false);
  private modalReady = false;
  
  // Data State (shared across steps)
  readonly selectedFile = signal<File | null>(null);
  readonly parsedData = signal<ParsedFileData | null>(null);
  readonly columnPreviews = signal<ColumnPreview[]>([]);
  readonly columnMappings = signal<ColumnMapping[]>([]);
  readonly validationResult = signal<ValidationResult | null>(null);
  readonly importResult = signal<ImportResult | null>(null);
  
  // Options State
  readonly hasHeaders = signal(true);
  readonly delimiter = signal(',');
  readonly skipErrors = signal(true);
  
  // Computed
  readonly canProceed = computed(() => {
    const step = this.currentStep();
    switch (step) {
      case 'upload': return this.selectedFile() !== null;
      case 'preview': return this.parsedData() !== null;
      case 'mapping': return this.columnMappings().length > 0;
      case 'validation': return this.validationResult()?.isValid || this.skipErrors();
      case 'confirm': return true;
      default: return false;
    }
  });

  readonly stepTitle = computed(() => {
    const titles: Record<ImportStep, string> = {
      upload: 'Upload File', preview: 'Preview Data', mapping: 'Map Columns',
      validation: 'Validate Data', confirm: 'Confirm Import', complete: 'Import Complete'
    };
    return titles[this.currentStep()];
  });

  readonly stepNumber = computed(() => {
    const steps: ImportStep[] = ['upload', 'preview', 'mapping', 'validation', 'confirm', 'complete'];
    return steps.indexOf(this.currentStep()) + 1;
  });

  readonly totalSteps = 6;

  ngAfterViewInit(): void {
    this.modalReady = true;
  }

  // Modal Control
  open(): void {
    this.reset();
    this.isOpen.set(true);
    setTimeout(() => this.showModal(), 0);
  }

  close(): void {
    this.isOpen.set(false);
    this.closeModal();
    this.cancelled.emit();
  }

  // Child Event Handlers
  onFileSelected(file: File): void {
    this.selectedFile.set(file);
  }

  onHasHeadersChanged(value: boolean): void {
    this.hasHeaders.set(value);
  }

  onDelimiterChanged(value: string): void {
    this.delimiter.set(value);
  }

  onMappingsChanged(mappings: ColumnMapping[]): void {
    this.columnMappings.set(mappings);
  }

  onSkipErrorsChanged(value: boolean): void {
    this.skipErrors.set(value);
  }

  // Navigation
  async nextStep(): Promise<void> {
    const current = this.currentStep();
    if (current === 'upload') await this.parseFile();
    else if (current === 'preview') this.currentStep.set('mapping');
    else if (current === 'mapping') await this.validateData();
    else if (current === 'validation') this.currentStep.set('confirm');
    else if (current === 'confirm') await this.executeImport();
  }

  previousStep(): void {
    const steps: ImportStep[] = ['upload', 'preview', 'mapping', 'validation', 'confirm', 'complete'];
    const currentIndex = steps.indexOf(this.currentStep());
    if (currentIndex > 0) this.currentStep.set(steps[currentIndex - 1]);
  }

  finishImport(): void {
    const result = this.importResult();
    if (result?.importedItems.length) this.importComplete.emit(result.importedItems);
    this.close();
  }

  // Private Methods
  private reset(): void {
    this.currentStep.set('upload');
    this.selectedFile.set(null);
    this.parsedData.set(null);
    this.columnPreviews.set([]);
    this.columnMappings.set([]);
    this.validationResult.set(null);
    this.importResult.set(null);
    this.hasHeaders.set(true);
    this.delimiter.set(',');
    this.skipErrors.set(true);
  }

  private async parseFile(): Promise<void> {
    const file = this.selectedFile();
    if (!file) return;

    this.processing.set(true);
    try {
      const data = await this.importService.parseFile(file, this.hasHeaders(), this.delimiter());
      this.parsedData.set(data);
      this.columnPreviews.set(this.importService.analyzeColumns(data));
      this.currentStep.set('preview');
    } catch (error) {
      // TODO: Replace with Modus notification/toast component
      console.error('Failed to parse file:', error);
    } finally {
      this.processing.set(false);
    }
  }

  private async validateData(): Promise<void> {
    const data = this.parsedData();
    const mappings = this.columnMappings();
    if (!data || !mappings.length) return;

    this.processing.set(true);
    try {
      this.validationResult.set(this.importService.validateImport(data, mappings));
      this.currentStep.set('validation');
    } catch (error) {
      // TODO: Replace with Modus notification/toast component
      console.error('Validation failed:', error);
    } finally {
      this.processing.set(false);
    }
  }

  private async executeImport(): Promise<void> {
    const data = this.parsedData();
    const mappings = this.columnMappings();
    if (!data || !mappings.length) return;

    this.processing.set(true);
    try {
      const result = await this.importService.executeImport(data, mappings, { skipErrors: this.skipErrors() });
      this.importResult.set(result);
      if (result.success && result.itemsImported > 0) {
        this.currentStep.set('complete');
      } else {
        // TODO: Replace with Modus notification/toast component
        console.error('Import failed. Please check the errors.');
      }
    } catch (error) {
      // TODO: Replace with Modus notification/toast component
      console.error('Import failed:', error);
    } finally {
      this.processing.set(false);
    }
  }

  private showModal(): void {
    const modal = this.modalElement?.nativeElement ?? 
      document.getElementById('bom-import-wizard-modal') ??
      document.querySelector('modus-wc-modal[modal-id="bom-import-wizard-modal"]');
    
    if (modal) {
      const innerDialog = (modal as any).shadowRoot?.querySelector('dialog');
      if (innerDialog?.showModal) innerDialog.showModal();
      else if (typeof (modal as any).showModal === 'function') (modal as any).showModal();
    }
  }

  private closeModal(): void {
    const modal = this.modalElement?.nativeElement ??
      document.getElementById('bom-import-wizard-modal') ??
      document.querySelector('modus-wc-modal[modal-id="bom-import-wizard-modal"]');
    if (modal && typeof (modal as any).close === 'function') (modal as any).close();
  }
}
