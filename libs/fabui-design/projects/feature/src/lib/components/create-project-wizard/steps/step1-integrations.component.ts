import { ChangeDetectionStrategy, ChangeDetectorRef, Component, input, output, OnInit, inject, DestroyRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ModusWcTextInputComponent, ModusWcCheckboxComponent, ModusWcSwitchComponent, ModusWcRadioComponent, ModusWcInputLabelComponent } from '@hcworkspace/fabui-design/ui-components';

export interface IntegrationsFormData {
  trimbleConnectMode: 'create' | 'link';
  autoSyncAccess: boolean;
  projectSightActive: boolean;
  projectSightMode: 'create' | 'link';
  projectSightPortfolio?: string;
}

@Component({
  selector: 'fabui-wizard-step1-integrations',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ModusWcCheckboxComponent, ModusWcTextInputComponent, ModusWcSwitchComponent, ModusWcRadioComponent, ModusWcInputLabelComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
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

  // Outputs
  readonly valueChange = output<IntegrationsFormData>();
  readonly validityChange = output<boolean>();

  // Reactive Form
  readonly form = this.fb.group({
    trimbleConnectMode: ['create' as 'create' | 'link'],
    autoSyncAccess: [true],
    projectSightActive: [false],
    projectSightMode: ['create' as 'create' | 'link'],
    projectSightPortfolio: [''],
  });

  ngOnInit(): void {
    // Initialize with data if provided
    if (this.initialData()) {
      this.form.patchValue({
        trimbleConnectMode: this.initialData()?.trimbleConnectMode || 'create',
        autoSyncAccess: this.initialData()?.autoSyncAccess ?? true,
        projectSightActive: this.initialData()?.projectSightActive ?? false,
        projectSightMode: this.initialData()?.projectSightMode || 'create',
        projectSightPortfolio: this.initialData()?.projectSightPortfolio || '',
      });
    }

    // Sync projectSightActive input with form
    this.form.patchValue({ projectSightActive: this.projectSightActive() });

    // Emit value changes to parent
    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(values => {
        const formData: IntegrationsFormData = {
          trimbleConnectMode: values.trimbleConnectMode || 'create',
          autoSyncAccess: values.autoSyncAccess ?? true,
          projectSightActive: values.projectSightActive ?? false,
          projectSightMode: values.projectSightMode || 'create',
          projectSightPortfolio: values.projectSightPortfolio,
        };
        this.valueChange.emit(formData);
      });

    // Emit validity changes to parent
    this.form.statusChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.validityChange.emit(this.form.valid);
      });
  }

  // Methods
  onTrimbleConnectModeChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.form.patchValue({ trimbleConnectMode: target.value as 'create' | 'link' });
  }

  onProjectSightModeChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.form.patchValue({ projectSightMode: target.value as 'create' | 'link' });
  }

  onAutoSyncChange(): void {
    const currentValue = this.form.get('autoSyncAccess')?.value ?? true;
    this.form.patchValue({ autoSyncAccess: !currentValue });
  }

  onProjectSightToggle(event: any): void {
    const checked = event.detail?.checked ?? false;
    this.form.patchValue({ projectSightActive: checked });
    this.cdr.markForCheck();
  }

  onPortfolioChange(event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    this.form.patchValue({ projectSightPortfolio: value });
  }
}
