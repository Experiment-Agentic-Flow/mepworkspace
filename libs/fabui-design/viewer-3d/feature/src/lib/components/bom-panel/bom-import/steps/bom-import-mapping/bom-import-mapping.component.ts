import { Component, input, output, signal, effect, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ModusWcSelectComponent } from '@hcworkspace/fabui-design/ui-components';
import { ModusWcAlertComponent } from '@hcworkspace/fabui-design/ui-components';
import { 
  ParsedFileData, 
  ColumnMapping, 
  ColumnPreview,
  STANDARD_MAPPING_TEMPLATES,
  MappingTemplate 
} from '../../bom-import.models';

/**
 * Step 3: Column mapping step for BOM import wizard.
 * Uses Reactive Forms with Modus bridge pattern for data binding.
 */
@Component({
  selector: 'fabui-bom-import-mapping',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ModusWcAlertComponent, ModusWcSelectComponent],
  template: `
    @if (parsedData(); as data) {
      <div class="mapping-step">
        <div class="template-selector">
          <modus-wc-select
            id="template-select"
            label="Use a template"
            [options]="templateOptions"
            [value]="templateControl.value"
            (inputChange)="onTemplateChange($event)">
          </modus-wc-select>
        </div>

        <modus-wc-alert type="info" [message]="'Map your file columns to BOM fields. Fields marked with * are required.'"></modus-wc-alert>

        <div class="mapping-grid">
          <div class="mapping-header">
            <div class="col-source">File Column</div>
            <div class="col-samples">Sample Data</div>
            <div class="col-target">Maps To</div>
          </div>

          @for (preview of columnPreviews(); track preview.name) {
            <div class="mapping-row">
              <div class="col-source">
                <strong>{{ preview.name }}</strong>
                <span class="col-type">{{ preview.detectedType }}</span>
              </div>
              
              <div class="col-samples">
                @for (sample of preview.samples.slice(0, 3); track $index) {
                  <span class="sample-value">{{ sample }}</span>
                }
              </div>
              
              <div class="col-target">
                <modus-wc-select
                  class="field-selector"
                  [options]="availableFieldOptions"
                  [value]="getMappingForColumn(preview.name)"
                  (inputChange)="onMappingChange(preview.name, $event)">
                </modus-wc-select>
              </div>
            </div>
          }
        </div>
      </div>
    }
  `,
  styleUrl: '../../bom-import-wizard.component.scss'
})
export class BomImportMappingComponent {
  private readonly fb = inject(FormBuilder);

  // Inputs
  readonly parsedData = input.required<ParsedFileData | null>();
  readonly columnPreviews = input.required<ColumnPreview[]>();
  readonly initialMappings = input<ColumnMapping[]>([]);

  // Outputs
  readonly mappingsChanged = output<ColumnMapping[]>();

  // Reactive Forms
  readonly mappingForm: FormGroup;
  readonly templateControl = this.fb.control('standard');

  // Local state
  readonly columnMappings = signal<ColumnMapping[]>([]);
  readonly templates: MappingTemplate[] = STANDARD_MAPPING_TEMPLATES;

  readonly availableFields = [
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

  // Modus select options format
  readonly templateOptions = computed(() => 
    this.templates.map(t => ({ value: t.id, label: `${t.name} - ${t.description}` }))
  );

  readonly availableFieldOptions = this.availableFields;

  constructor() {
    this.mappingForm = this.fb.group({
      template: this.templateControl
    });

    // Sync initial mappings
    effect(() => {
      const initial = this.initialMappings();
      if (initial.length > 0) {
        this.columnMappings.set([...initial]);
      }
    });

    // Emit changes when mappings change
    effect(() => {
      const mappings = this.columnMappings();
      this.mappingsChanged.emit(mappings);
    });
  }

  onTemplateChange(event: any): void {
    const templateId = event.target?.value ?? event.detail?.value ?? event.detail ?? 'standard';
    this.templateControl.setValue(templateId);
    this.applyTemplate(templateId);
  }

  private applyTemplate(templateId: string): void {
    const template = this.templates.find(t => t.id === templateId);
    if (!template) return;

    const data = this.parsedData();
    if (!data) return;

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

  onMappingChange(columnName: string, event: any): void {
    const targetField = event.target?.value ?? event.detail?.value ?? event.detail ?? 'skip';
    const mappings = [...this.columnMappings()];
    const existingIndex = mappings.findIndex(m => m.sourceColumn === columnName);

    if (targetField === 'skip') {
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
}
