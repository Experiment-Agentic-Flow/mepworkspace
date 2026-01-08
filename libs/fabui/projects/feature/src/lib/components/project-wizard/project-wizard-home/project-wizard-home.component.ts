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

	readonly options: ReadonlyArray<{ value: IntegrationsPreference; label: string; description: string }> = [
		{
			value: 'include',
			label: 'Configure integrations',
			description: 'Step through ProjectSight and Trimble Connect setup.',
		},
		{
			value: 'skip',
			label: 'Skip integrations for now',
			description: 'You can configure external systems later from project settings.',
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
