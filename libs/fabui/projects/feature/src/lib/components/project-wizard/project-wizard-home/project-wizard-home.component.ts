import { Component, effect, inject, input, InputSignal, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';

type IntegrationsPreference = 'include' | 'skip';
type HomeFormGroup = FormGroup<{
  preference: FormControl<IntegrationsPreference>;
}>;

@Component({
  selector: 'fabui-project-wizard-home',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule],
  templateUrl: './project-wizard-home.component.html',
  styleUrls: ['./project-wizard-home.component.scss'],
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

  readonly skipIntegrationsChange = output<boolean>();
  readonly validityChange = output<boolean>();

  private readonly formBuilder = inject(FormBuilder);
  private readonly transloco = inject(TranslocoService);

  readonly formLabel = this.transloco.translate('projects.wizard.steps.home.formLabel');
  readonly formDescription = this.transloco.translate('projects.wizard.steps.home.formDescription');

  readonly options: ReadonlyArray<{
    value: IntegrationsPreference;
    label: string;
    description: string;
    features: string[];
  }> = [
    {
      value: 'include',
      label: this.transloco.translate('projects.wizard.steps.home.connectExistingLabel'),
      description: this.transloco.translate('projects.wizard.steps.home.connectExistingDescription'),
      features: [
        this.transloco.translate('projects.wizard.steps.home.connectExistingFeature1'),
        this.transloco.translate('projects.wizard.steps.home.connectExistingFeature2'),
        this.transloco.translate('projects.wizard.steps.home.connectExistingFeature3'),
      ],
    },
    {
      value: 'skip',
      label: this.transloco.translate('projects.wizard.steps.home.newProjectLabel'),
      description: this.transloco.translate('projects.wizard.steps.home.newProjectDescription'),
      features: [
        this.transloco.translate('projects.wizard.steps.home.newProjectFeature1'),
        this.transloco.translate('projects.wizard.steps.home.newProjectFeature2'),
        this.transloco.translate('projects.wizard.steps.home.newProjectFeature3'),
      ],
    },
  ];

  readonly form: HomeFormGroup = this.formBuilder.group({
    preference: this.formBuilder.control<IntegrationsPreference>('include', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      const skip = value.preference === 'skip';
      this.skipIntegrationsChange.emit(skip);
      this.validityChange.emit(this.form.valid);
    });

    effect(() => {
      const shouldSkip = this.skipIntegrations();
      const desiredPreference: IntegrationsPreference = shouldSkip ? 'skip' : 'include';
      if (this.form.controls.preference.value !== desiredPreference) {
        this.form.controls.preference.setValue(desiredPreference, { emitEvent: false });
      }
      this.form.updateValueAndValidity({ emitEvent: false });
      this.validityChange.emit(this.form.valid);
    });
  }

  isSelected(value: IntegrationsPreference): boolean {
    return this.form.controls.preference.value === value;
  }
}
