import { CommonModule } from '@angular/common';
import { Component, effect, inject, input, InputSignal, output, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';

type IntegrationsPreference = 'include' | 'skip';
type HomeFormGroup = FormGroup<{
  preference: FormControl<IntegrationsPreference | null>;
}>;
type HomeOption = Readonly<{
  value: IntegrationsPreference;
  labelKey: string;
  descriptionKey: string;
  featureKeys: readonly string[];
}>;

@Component({
  selector: 'fabui-project-wizard-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslocoModule],
  templateUrl: './project-wizard-home.component.html',
  styleUrls: ['./project-wizard-home.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class ProjectWizardHomeComponent {
  readonly skipIntegrations: InputSignal<boolean> = input(false);
  readonly isActive: InputSignal<boolean> = input(false);

  readonly skipIntegrationsChange = output<boolean>();
  readonly validityChange = output<boolean>();
  readonly advance = output<void>();

  private readonly formBuilder = inject(FormBuilder);
  private isResetting = false;

  readonly options: readonly HomeOption[] = [
    {
      value: 'include',
      labelKey: 'connectExistingLabel',
      descriptionKey: 'connectExistingDescription',
      featureKeys: ['connectExistingFeature1', 'connectExistingFeature2', 'connectExistingFeature3'],
    },
    {
      value: 'skip',
      labelKey: 'newProjectLabel',
      descriptionKey: 'newProjectDescription',
      featureKeys: ['newProjectFeature1', 'newProjectFeature2', 'newProjectFeature3'],
    },
  ];

  readonly form: HomeFormGroup = this.formBuilder.group({
    preference: this.formBuilder.control<IntegrationsPreference | null>(null, {
      validators: [Validators.required],
    }),
  });

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      const skip = value.preference === 'skip';
      this.skipIntegrationsChange.emit(skip);
      this.validityChange.emit(this.form.valid);
      if (value.preference) {
        this.advance.emit();
      }
    });

    effect(() => {
      if (this.isActive()) {
        if (this.isResetting) {
          return;
        }
        this.isResetting = true;
        this.resetSelection();
        queueMicrotask(() => {
          this.isResetting = false;
        });
        return;
      }
      const shouldSkip = this.skipIntegrations();
      if (!shouldSkip) {
        return;
      }
      const desiredPreference: IntegrationsPreference = 'skip';
      if (this.form.controls.preference.value !== desiredPreference) {
        this.form.controls.preference.setValue(desiredPreference, { emitEvent: false });
        this.form.updateValueAndValidity({ emitEvent: false });
        this.validityChange.emit(this.form.valid);
      }
    });
  }

  isSelected(value: IntegrationsPreference): boolean {
    return this.form.controls.preference.value === value;
  }

  private resetSelection(): void {
    if (this.form.controls.preference.value !== null) {
      this.form.controls.preference.setValue(null, { emitEvent: false });
    }
    this.form.updateValueAndValidity({ emitEvent: false });
    this.skipIntegrationsChange.emit(false);
    this.validityChange.emit(this.form.valid);
  }
}
