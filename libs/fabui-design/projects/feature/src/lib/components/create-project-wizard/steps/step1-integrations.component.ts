import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  input,
  output,
  signal,
  OnInit,
  inject,
  DestroyRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ModusWcTextInputComponent,
  ModusWcCheckboxComponent,
  ModusWcSwitchComponent,
  ModusWcRadioComponent,
  ModusWcInputLabelComponent,
  ModusWcSelectComponent,
  ModusWcIconComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { extractModusBooleanValue, extractModusValue } from '@hcworkspace/fabui-design/shared/util';

/**
 * Mock Trimble Connect projects for the "Link to existing" flow.
 * In a real implementation this would come from ProjectsFacade.loadCustomerProjects().
 */
export const MOCK_TC_PROJECTS = [
  { id: 'TC-2024-001', name: 'Downtown Office Complex' },
  { id: 'TC-2024-002', name: 'Harbor View Residential Tower' },
  { id: 'TC-2024-003', name: 'Metro Transit Hub Expansion' },
  { id: 'TC-2024-004', name: 'Central Hospital Wing B' },
  { id: 'TC-2024-005', name: 'Northgate Industrial Park' },
  { id: 'TC-2024-006', name: 'Riverside Mixed-Use Development' },
  { id: 'TC-2024-007', name: 'University Science Building' },
  { id: 'TC-2024-008', name: 'Airport Terminal Renovation' },
] as const;

export interface IntegrationsFormData {
  trimbleConnectMode: 'create' | 'link';
  trimbleConnectProjectId?: string;
  trimbleConnectProjectName?: string;
  autoSyncAccess: boolean;
  projectSightActive: boolean;
  projectSightMode: 'create' | 'link';
  projectSightPortfolio?: string;
}

@Component({
  selector: 'fabui-wizard-step1-integrations',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ModusWcCheckboxComponent,
    ModusWcTextInputComponent,
    ModusWcSwitchComponent,
    ModusWcRadioComponent,
    ModusWcInputLabelComponent,
    ModusWcSelectComponent,
    ModusWcIconComponent,
  ],
  templateUrl: './step1-integrations.component.html',
  styleUrl: '../create-project-wizard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step1IntegrationsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);

  // Inputs
  readonly initialData = input<Partial<IntegrationsFormData> | null>(null);
  readonly projectSightActive = input<boolean>(false);
  readonly isProjectSightDisabled = input<boolean>(false);
  readonly disabled = input<boolean>(false);

  // Outputs
  readonly valueChange = output<IntegrationsFormData>();
  readonly validityChange = output<boolean>();

  // TC project options for select dropdown
  readonly tcProjectOptions = MOCK_TC_PROJECTS.map((p) => ({ label: p.name, value: p.id }));

  // Signal-tracked mode so OnPush templates re-evaluate on radio change
  readonly trimbleConnectMode = signal<'create' | 'link'>('create');

  // Reactive Form
  readonly form = this.fb.group({
    trimbleConnectMode: ['create' as 'create' | 'link'],
    trimbleConnectProjectId: [''],
    autoSyncAccess: [true],
    projectSightActive: [false],
    projectSightMode: ['create' as 'create' | 'link'],
    projectSightPortfolio: [''],
  });

  ngOnInit(): void {
    // Initialize with data if provided
    if (this.initialData()) {
      const initialMode = this.initialData()?.trimbleConnectMode || 'create';
      this.form.patchValue({
        trimbleConnectMode: initialMode,
        trimbleConnectProjectId: this.initialData()?.trimbleConnectProjectId || '',
        autoSyncAccess: this.initialData()?.autoSyncAccess ?? true,
        projectSightActive: this.initialData()?.projectSightActive ?? false,
        projectSightMode: this.initialData()?.projectSightMode || 'create',
        projectSightPortfolio: this.initialData()?.projectSightPortfolio || '',
      });
      this.trimbleConnectMode.set(initialMode);
    }

    // Sync projectSightActive input with form
    this.form.patchValue({ projectSightActive: this.projectSightActive() });

    // Disable entire form when disabled input is true (post-creation)
    if (this.disabled()) {
      this.form.disable();
    }

    // Emit value changes to parent
    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((values) => {
      const tcProject = MOCK_TC_PROJECTS.find((p) => p.id === values.trimbleConnectProjectId);
      const formData: IntegrationsFormData = {
        trimbleConnectMode: values.trimbleConnectMode || 'create',
        trimbleConnectProjectId: values.trimbleConnectProjectId || undefined,
        trimbleConnectProjectName: tcProject?.name,
        autoSyncAccess: values.autoSyncAccess ?? true,
        projectSightActive: values.projectSightActive ?? false,
        projectSightMode: values.projectSightMode || 'create',
        projectSightPortfolio: values.projectSightPortfolio,
      };
      this.valueChange.emit(formData);
    });

    // Emit validity changes to parent
    this.form.statusChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.validityChange.emit(this.form.valid);
    });
  }

  // Methods
  setTrimbleConnectMode(mode: 'create' | 'link'): void {
    this.trimbleConnectMode.set(mode);
    this.form.patchValue({
      trimbleConnectMode: mode,
      ...(mode === 'create' ? { trimbleConnectProjectId: '' } : {}),
    });
  }

  onTrimbleConnectModeChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.setTrimbleConnectMode(target.value as 'create' | 'link');
  }

  setProjectSightMode(mode: 'create' | 'link'): void {
    this.form.patchValue({ projectSightMode: mode });
  }

  onProjectSightModeChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.setProjectSightMode(target.value as 'create' | 'link');
  }

  onTcProjectSelected(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.patchValue({ trimbleConnectProjectId: value });
  }

  onAutoSyncChange(): void {
    const currentValue = this.form.get('autoSyncAccess')?.value ?? true;
    this.form.patchValue({ autoSyncAccess: !currentValue });
  }

  onProjectSightToggle(event: CustomEvent<boolean> | Event): void {
    const checked = extractModusBooleanValue(event);
    this.form.patchValue({ projectSightActive: checked });
    this.cdr.markForCheck();
  }

  onPortfolioChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.form.patchValue({ projectSightPortfolio: value });
  }
}
