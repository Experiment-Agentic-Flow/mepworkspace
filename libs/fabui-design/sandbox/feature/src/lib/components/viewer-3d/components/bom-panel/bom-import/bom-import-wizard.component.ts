import { Component, Output, EventEmitter, signal, computed, inject, CUSTOM_ELEMENTS_SCHEMA, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButton,
  ModusWcModal,
  ModusWcSelect,
  ModusWcAlert,
  ModusWcProgress,
  ModusWcCheckbox,
  ModusWcTable
} from '@trimble-oss/moduswebcomponents-angular';
import { BomImportService } from './bom-import.service';
import {
  ImportProcessState,
  ImportStep,
  ParsedFileData,
  ColumnMapping,
  ValidationResult,
  ImportResult,
  ColumnPreview,
  STANDARD_MAPPING_TEMPLATES
} from './bom-import.models';
import { BOMItem } from '../bom.models';

@Component({
  selector: 'fabui-bom-import-wizard',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButton,
    ModusWcModal,
    ModusWcSelect,
    ModusWcAlert,
    ModusWcProgress,
    ModusWcCheckbox,
    ModusWcTable
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './bom-import-wizard.component.html',
  styleUrls: ['./bom-import-wizard.component.scss']
})
export class BomImportWizardComponent implements AfterViewInit {
  private importService = inject(BomImportService);

  @ViewChild('importModal') modalElement!: ElementRef<HTMLElement>;
  @Output() importComplete = new EventEmitter<BOMItem[]>();
  @Output() cancelled = new EventEmitter<void>();

  // State
  isOpen = signal(false);
  currentStep = signal<ImportStep>('upload');
  private modalReady = false;
  processing = signal(false);
  
  // File & Parse Data
  selectedFile = signal<File | null>(null);
  parsedData = signal<ParsedFileData | null>(null);
  columnPreviews = signal<ColumnPreview[]>([]);
  
  // Mapping
  columnMappings = signal<ColumnMapping[]>([]);
  selectedTemplate = signal<string>('standard');
  hasHeaders = signal(true);
  delimiter = signal(',');
  
  // Validation
  validationResult = signal<ValidationResult | null>(null);
  skipErrors = signal(true);
  
  // Import
  importResult = signal<ImportResult | null>(null);
  
  // Available templates
  templates = STANDARD_MAPPING_TEMPLATES;
  
  // Computed
  canProceed = computed(() => {
    const step = this.currentStep();
    switch (step) {
      case 'upload':
        return this.selectedFile() !== null;
      case 'preview':
        return this.parsedData() !== null;
      case 'mapping':
        return this.columnMappings().length > 0;
      case 'validation':
        return this.validationResult()?.isValid || this.skipErrors();
      case 'confirm':
        return true;
      default:
        return false;
    }
  });

  stepTitle = computed(() => {
    const titles: Record<ImportStep, string> = {
      upload: 'Upload File',
      preview: 'Preview Data',
      mapping: 'Map Columns',
      validation: 'Validate Data',
      confirm: 'Confirm Import',
      complete: 'Import Complete'
    };
    return titles[this.currentStep()];
  });

  stepNumber = computed(() => {
    const steps: ImportStep[] = ['upload', 'preview', 'mapping', 'validation', 'confirm', 'complete'];
    return steps.indexOf(this.currentStep()) + 1;
  });

  totalSteps = 6;

  ngAfterViewInit(): void {
    this.modalReady = true;
    console.log('📋 Import wizard modal ready:', this.modalElement?.nativeElement ? 'YES' : 'NO');
  }

  // Open wizard - uses native dialog showModal()
  open(): void {
    this.reset();
    this.isOpen.set(true);
    
    // Use setTimeout to ensure Angular has rendered the modal
    setTimeout(() => {
      // Try multiple methods to find the modal
      let modal: any = null;
      
      // Method 1: ViewChild reference (if available)
      if (this.modalElement?.nativeElement) {
        modal = this.modalElement.nativeElement;
        console.log('✅ Found modal via ViewChild');
      }
      
      // Method 2: Direct ID lookup
      if (!modal) {
        modal = document.getElementById('bom-import-wizard-modal');
        if (modal) {
          console.log('✅ Found modal via ID lookup');
        }
      }
      
      // Method 3: Query selector
      if (!modal) {
        modal = document.querySelector('modus-wc-modal[modal-id="bom-import-wizard-modal"]');
        if (modal) {
          console.log('✅ Found modal via querySelector');
        }
      }
      
      if (modal) {
        console.log('🔍 Modal element found:', modal);
        console.log('   tagName:', modal.tagName);
        console.log('   showModal type:', typeof modal.showModal);
        
        // Modus WC Modal might wrap a native dialog - try to find it
        const innerDialog = modal.shadowRoot?.querySelector('dialog') || 
                          modal.querySelector('dialog');
        
        if (innerDialog) {
          console.log('🔍 Found inner <dialog> element');
          if (typeof innerDialog.showModal === 'function') {
            innerDialog.showModal();
            console.log('✅ Import wizard opened via inner dialog');
            return;
          }
        }
        
        // Otherwise try the modus-wc-modal element directly
        if (typeof modal.showModal === 'function') {
          modal.showModal();
          console.log('✅ Import wizard opened via modus-wc-modal');
        } else {
          console.error('❌ showModal method not found on modal or inner dialog');
        }
      } else {
        console.error('❌ Modal element not found');
      }
    }, 0);
  }

  // Close wizard - uses native dialog close()
  close(): void {
    this.isOpen.set(false);
    
    // Try multiple methods to find and close the modal
    let modal: any = null;
    
    if (this.modalElement?.nativeElement) {
      modal = this.modalElement.nativeElement;
    } else {
      modal = document.getElementById('bom-import-wizard-modal') || 
              document.querySelector('modus-wc-modal[modal-id="bom-import-wizard-modal"]');
    }
    
    if (modal && typeof modal.close === 'function') {
      modal.close();
      console.log('✅ Import wizard closed');
    }
    
    this.cancelled.emit();
  }

  // Reset state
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

  // ============================================================================
  // Step 1: Upload
  // ============================================================================

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedFile.set(input.files[0]);
    }
  }

  async parseFile(): Promise<void> {
    const file = this.selectedFile();
    if (!file) return;

    this.processing.set(true);
    try {
      const data = await this.importService.parseFile(file, this.hasHeaders(), this.delimiter());
      this.parsedData.set(data);
      
      // Analyze columns
      const previews = this.importService.analyzeColumns(data);
      this.columnPreviews.set(previews);
      
      // Auto-apply standard template
      this.applyTemplate('standard');
      
      this.currentStep.set('preview');
    } catch (error) {
      console.error('Parse error:', error);
      alert(`Failed to parse file: ${(error as Error).message}`);
    } finally {
      this.processing.set(false);
    }
  }

  // ============================================================================
  // Step 2: Preview
  // ============================================================================

  onHasHeadersChange(event: any): void {
    const checked = event.detail?.target?.checked ?? event.target?.checked ?? true;
    this.hasHeaders.set(checked);
  }

  onDelimiterChange(event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? ',';
    this.delimiter.set(value);
  }

  // ============================================================================
  // Step 3: Mapping
  // ============================================================================

  onTemplateChange(event: any): void {
    const templateId = event.detail?.target?.value ?? event.target?.value;
    this.selectedTemplate.set(templateId);
    this.applyTemplate(templateId);
  }

  private applyTemplate(templateId: string): void {
    const template = this.templates.find(t => t.id === templateId);
    if (!template) return;

    const data = this.parsedData();
    if (!data) return;

    // Try to match template columns to actual columns
    const mappings: ColumnMapping[] = [];
    
    template.mappings.forEach(templateMapping => {
      const sourceCol = templateMapping.sourceColumn as string;
      
      // Try exact match
      let columnIndex = data.headers.findIndex(h => 
        h.toLowerCase().trim() === sourceCol.toLowerCase().trim()
      );
      
      // Try partial match
      if (columnIndex === -1) {
        columnIndex = data.headers.findIndex(h => 
          h.toLowerCase().includes(sourceCol.toLowerCase()) ||
          sourceCol.toLowerCase().includes(h.toLowerCase())
        );
      }

      if (columnIndex >= 0) {
        mappings.push({
          sourceColumn: data.headers[columnIndex],
          targetField: templateMapping.targetField,
          transform: templateMapping.transform,
          required: templateMapping.required
        });
      }
    });

    this.columnMappings.set(mappings);
  }

  onMappingChange(columnName: string, targetField: string): void {
    const mappings = [...this.columnMappings()];
    const existingIndex = mappings.findIndex(m => m.sourceColumn === columnName);

    if (targetField === 'skip') {
      // Remove mapping
      if (existingIndex >= 0) {
        mappings.splice(existingIndex, 1);
      }
    } else {
      const newMapping: ColumnMapping = {
        sourceColumn: columnName,
        targetField: targetField as any,
        required: ['partNumber', 'name', 'quantity', 'category'].includes(targetField)
      };

      if (existingIndex >= 0) {
        mappings[existingIndex] = newMapping;
      } else {
        mappings.push(newMapping);
      }
    }

    this.columnMappings.set(mappings);
  }

  getMappingForColumn(columnName: string): string {
    const mapping = this.columnMappings().find(m => m.sourceColumn === columnName);
    return mapping?.targetField || 'skip';
  }

  // ============================================================================
  // Step 4: Validation
  // ============================================================================

  async validateData(): Promise<void> {
    const data = this.parsedData();
    const mappings = this.columnMappings();
    
    if (!data || mappings.length === 0) return;

    this.processing.set(true);
    try {
      const result = this.importService.validateImport(data, mappings);
      this.validationResult.set(result);
      this.currentStep.set('validation');
    } catch (error) {
      console.error('Validation error:', error);
      alert(`Validation failed: ${(error as Error).message}`);
    } finally {
      this.processing.set(false);
    }
  }

  onSkipErrorsChange(event: any): void {
    const checked = event.detail?.target?.checked ?? event.target?.checked ?? true;
    this.skipErrors.set(checked);
  }

  // ============================================================================
  // Step 5: Import
  // ============================================================================

  async executeImport(): Promise<void> {
    const data = this.parsedData();
    const mappings = this.columnMappings();
    
    if (!data || mappings.length === 0) return;

    this.processing.set(true);
    try {
      const result = await this.importService.executeImport(data, mappings, {
        skipErrors: this.skipErrors()
      });
      
      this.importResult.set(result);
      
      if (result.success && result.itemsImported > 0) {
        this.currentStep.set('complete');
      } else {
        alert('Import failed. Please check the errors.');
      }
    } catch (error) {
      console.error('Import error:', error);
      alert(`Import failed: ${(error as Error).message}`);
    } finally {
      this.processing.set(false);
    }
  }

  finishImport(): void {
    const result = this.importResult();
    if (result && result.importedItems.length > 0) {
      this.importComplete.emit(result.importedItems);
    }
    this.close();
  }

  // ============================================================================
  // Navigation
  // ============================================================================

  nextStep(): void {
    const current = this.currentStep();
    
    if (current === 'upload') {
      this.parseFile();
    } else if (current === 'preview') {
      this.currentStep.set('mapping');
    } else if (current === 'mapping') {
      this.validateData();
    } else if (current === 'validation') {
      this.currentStep.set('confirm');
    } else if (current === 'confirm') {
      this.executeImport();
    }
  }

  previousStep(): void {
    const current = this.currentStep();
    const steps: ImportStep[] = ['upload', 'preview', 'mapping', 'validation', 'confirm', 'complete'];
    const currentIndex = steps.indexOf(current);
    
    if (currentIndex > 0) {
      this.currentStep.set(steps[currentIndex - 1]);
    }
  }

  // ============================================================================
  // Helpers
  // ============================================================================

  getAvailableFields(): Array<{ value: string; label: string }> {
    return [
      { value: 'skip', label: 'Skip Column' },
      { value: 'partNumber', label: 'Part Number *' },
      { value: 'name', label: 'Name *' },
      { value: 'quantity', label: 'Quantity *' },
      { value: 'category', label: 'Category *' },
      { value: 'familyName', label: 'Family Name' },
      { value: 'size', label: 'Size' },
      { value: 'length', label: 'Length' },
      { value: 'diameter', label: 'Diameter' },
      { value: 'weight', label: 'Weight' },
      { value: 'angle', label: 'Angle' },
      { value: 'workPackageName', label: 'Work Package' },
      { value: 'spoolName', label: 'Assembly/Spool' },
      { value: 'status', label: 'Status' },
      { value: 'description', label: 'Description' },
    ];
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }
}

