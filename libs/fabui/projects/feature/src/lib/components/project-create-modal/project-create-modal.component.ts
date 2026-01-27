import { CommonModule } from '@angular/common';
import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, inject, input, InputSignal, output, signal } from '@angular/core';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui/projects/models';
import { ModalComponent } from '@hcworkspace/fabui/shared/feature';
import { ModusWcDateFormatPipe } from '@hcworkspace/fabui/shared/util';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import {
  ModusWcButton,
  ModusWcCheckbox,
  ModusWcSelect,
  ModusWcTextInput,
} from '@trimble-oss/moduswebcomponents-angular';
import { DxDateBoxModule } from 'devextreme-angular';
import { featureScopeFactory } from '../../transloco.scope';

interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'fabui-project-create-modal',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    ModalComponent,
    ModusWcButton,
    ModusWcTextInput,
    ModusWcSelect,
    ModusWcCheckbox,
    DxDateBoxModule,
    ModusWcDateFormatPipe,
  ],
  providers: [
    ModusWcDateFormatPipe,
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './project-create-modal.component.html',
  styleUrls: ['./project-create-modal.component.scss'],
})
export class ProjectCreateModalComponent {
  // Inputs
  showCreateModal: InputSignal<boolean> = input.required<boolean>();
  newProject: InputSignal<Partial<Project>> = input.required<Partial<Project>>();
  validationErrors: InputSignal<Record<string, string>> = input.required<Record<string, string>>();
  datePickerFormat: InputSignal<
    'mm-dd-yyyy' | 'mm/dd/yyyy' | 'dd-mm-yyyy' | 'dd/mm/yyyy' | 'yyyy-mm-dd' | 'yyyy/mm/dd'
  > = input.required();
  datePickerWeekStartDay: InputSignal<
    'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday'
  > = input.required();

  // Date picker config based on browser locale (navigator.language)
  // US locale uses MM/dd/yyyy and others use dd/MM/yyyy
  readonly dateDisplayFormat: string;
  readonly datePlaceholder: string;

  constructor() {
    const isUSLocale = typeof navigator !== 'undefined' && navigator.language?.startsWith('en-US');
    this.dateDisplayFormat = isUSLocale ? 'MM/dd/yyyy' : 'dd/MM/yyyy';
    this.datePlaceholder = isUSLocale ? 'MM/DD/YYYY' : 'DD/MM/YYYY';
  }

  // Select options
  projectTypeSelectOptions: InputSignal<SelectOption[]> = input.required<SelectOption[]>();
  locationOptions: InputSignal<SelectOption[]> = input.required<SelectOption[]>();
  buildingTypeOptions: InputSignal<SelectOption[]> = input.required<SelectOption[]>();

  // Internal state for tabs and accordions
  activeTab = signal<'quick' | 'advanced'>('quick');
  openAccordions = signal<Set<string>>(new Set(['project-identification']));

  // Outputs
  closed = output<void>();
  projectFieldUpdate = output<{ field: string; value: string | number | boolean | Date | undefined }>();
  photoSelected = output<Event>();
  projectCreate = output<void>();

  // Expose enums to template
  ProjectStatus = ProjectStatus;
  ProjectPriority = ProjectPriority;

  // Computed signal for project number
  projectNumber = computed(() => {
    const project = this.newProject();
    const parts = [project.prefix || '', project.sequence || '', project.suffix || ''].filter(
      (part) => part.trim() !== ''
    );
    const result = parts.length > 0 ? parts.join('-') : '';
    project.number = result;
    return result;
  });

  public readonly projectsFacade = inject(ProjectsFacade);
  private readonly modusWcDateFormatPipe = inject(ModusWcDateFormatPipe);

  // Modal handlers
  closeCreateModal(): void {
    // Reset internal state when closing
    this.activeTab.set('quick');
    this.openAccordions.set(new Set(['project-identification']));
    this.closed.emit();
  }

  // Tab handlers
  switchTab(tab: 'quick' | 'advanced'): void {
    this.activeTab.set(tab);
  }

  // Accordion handlers
  toggleAccordion(sectionId: string): void {
    const current = this.openAccordions();
    const newSet = new Set(current);
    if (newSet.has(sectionId)) {
      newSet.delete(sectionId);
    } else {
      newSet.add(sectionId);
    }
    this.openAccordions.set(newSet);
  }

  isAccordionOpen(sectionId: string): boolean {
    return this.openAccordions().has(sectionId);
  }

  // Form field handlers
  updateProjectField(field: string, value: string | number | boolean | Date | undefined): void {
    this.projectFieldUpdate.emit({ field, value });
  }

  // Event handlers for form inputs
  onInputChange(field: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.updateProjectField(field, value);
  }

  // Modus component event handlers
  onModusInputChange(field: string, event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? '';
    this.updateProjectField(field, value);
  }

  onModusSelectChange(field: string, event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? event.detail;
    this.updateProjectField(field, value);
  }

  onModusNumberChange(field: string, event: CustomEvent): void {
    const value = Number(event.detail);
    this.updateProjectField(field, value);
  }

  onModusCheckboxChange(field: string, event: CustomEvent): void {
    const checked = event.detail;
    this.updateProjectField(field, checked);
  }

  onModusDateChange(field: string, event: any): void {
    let dateInputValue: string = event.detail.target.value;
    let dateISO: string = this.modusWcDateFormatPipe.transform(dateInputValue, this.datePickerFormat(), 'iso8601');
    this.updateProjectField(field, dateISO);
  }

  onStartDateChange(event: any): void {
    // DX DateBox returns a Date object in event.value
    const date: Date | null = event.value;
    // Convert to ISO string for storage (YYYY-MM-DD format)
    const isoString = date ? date.toISOString().split('T')[0] : '';
    this.updateProjectField('startDate', isoString);
  }

  onEndDateChange(event: any): void {
    // DX DateBox returns a Date object in event.value
    const date: Date | null = event.value;
    // Convert to ISO string for storage (YYYY-MM-DD format)
    const isoString = date ? date.toISOString().split('T')[0] : '';
    this.updateProjectField('estimatedCompletion', isoString);
  }

  onSelectChange(field: string, event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.updateProjectField(field, value);
  }

  onPhotoSelected(event: Event): void {
    this.photoSelected.emit(event);
  }

  // Create project
  createProject(): void {
    this.projectCreate.emit();
  }
}
