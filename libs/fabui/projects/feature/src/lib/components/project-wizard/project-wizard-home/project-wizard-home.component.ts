import { CommonModule } from '@angular/common';
import { Component, effect, inject, input, InputSignal, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

type IntegrationsPreference = 'include' | 'skip';
type HomeFormGroup = FormGroup<{
	preference: FormControl<IntegrationsPreference>;
}>;

@Component({
	selector: 'fabui-project-wizard-home',
	standalone: true,
	imports: [CommonModule, ReactiveFormsModule],
	templateUrl: './project-wizard-home.component.html',
	styleUrls: ['./project-wizard-home.component.scss'],
})
export class ProjectWizardHomeComponent {
	readonly skipIntegrations: InputSignal<boolean> = input(false);

	readonly skipIntegrationsChange = output<boolean>();
	readonly validityChange = output<boolean>();

	private readonly formBuilder = inject(FormBuilder);

  readonly formLabel = 'How would you like to create your project?';
  readonly formDescription = 'Choose whether to configure ProjectSight and Trimble Connect during this wizard or complete that setup later.';

	readonly options: ReadonlyArray<{ value: IntegrationsPreference; label: string; description: string; features: string[] }> = [
		{
			value: 'include',
			label: 'Connect to Existing Project',
			description: 'Link to Project Sight or Trimble Connect.',
      features: ['Link to Project Sight', 'Link to Trimble Connect', 'Sync existing data'],
		},
		{
			value: 'skip',
			label: 'New project from scratch',
			description: 'Set up a new project with all the details you need.',
      features: ['Optional integrations', 'Define project basics', 'Set location details'],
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
