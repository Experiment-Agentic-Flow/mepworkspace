import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, input, InputSignal, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
	FormBuilder,
	FormControl,
	FormGroup,
	ReactiveFormsModule,
	Validators,
} from '@angular/forms';
import { ProjectWizardDraft } from '../project-wizard/project-wizard.models';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { PickListItem } from '@hcworkspace/fabui/shared/picklist/model';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';

import type { IInputFeedbackProp } from '@trimble-oss/moduswebcomponents';
import {
  FabuiModusWcText,
  FabuiModusWcSelect,
} from '@hcworkspace/fabui/shared/common/ui';
import type { ISelectOption } from '@hcworkspace/fabui/shared/common/ui';

type LocationControlName = keyof LocationFormGroup['controls'];
type FeedbackMessage = { key: string; message: string };

type LocationFormGroup = FormGroup<{
	region: FormControl<string | null>;
	addressLine1: FormControl<string | null>;
	addressLine2: FormControl<string | null>;
	addressLine3: FormControl<string | null>;
	city: FormControl<string | null>;
	stateProvince: FormControl<string | null>;
	postalCode: FormControl<string | null>;
	country: FormControl<string | null>;
}>;

@Component({
	selector: 'fabui-project-wizard-location',
	standalone: true,
	imports: [CommonModule, ReactiveFormsModule, TranslocoModule, FabuiModusWcText, FabuiModusWcSelect],
	providers: [{ provide: TRANSLOCO_SCOPE, useFactory: featureScopeFactory, multi: true }],
	templateUrl: './project-wizard-location.component.html',
	styleUrls: ['./project-wizard-location.component.scss'],
})
export class ProjectWizardLocationComponent {
	readonly project: InputSignal<Partial<ProjectWizardDraft>> = input.required<Partial<ProjectWizardDraft>>();

	readonly valueChange = output<Partial<ProjectWizardDraft>>();
	readonly validityChange = output<boolean>();

	private readonly formBuilder = inject(FormBuilder);
	private readonly pickListFacade = inject(PickListFacade);

	readonly form: LocationFormGroup = this.formBuilder.group({
		region: this.formBuilder.control<string | null>(null),
		addressLine1: this.formBuilder.control<string | null>(null),
		addressLine2: this.formBuilder.control<string | null>(null),
		addressLine3: this.formBuilder.control<string | null>(null),
		city: this.formBuilder.control<string | null>(null),
		stateProvince: this.formBuilder.control<string | null>(null),
		postalCode: this.formBuilder.control<string | null>(null),
		country: this.formBuilder.control<string | null>(null),
	});

	readonly picklists = signal<Record<string, PickListItem[]>>({});
	readonly countryOptions = signal<PickListItem[]>([]);
	readonly regionOptions = signal<PickListItem[]>([]);

	readonly isAnyFieldFilled = signal(false);

	private readonly locationFields: LocationControlName[] = [
		'country', 'addressLine1', 'addressLine2', 'addressLine3', 'city', 'stateProvince', 'postalCode',
	];

	private readonly validationMessages: Partial<Record<LocationControlName, FeedbackMessage[]>> = {
		country: [{ key: 'required', message: 'validation.countryRequired' }],
		addressLine1: [{ key: 'required', message: 'validation.addressLine1Required' }],
		addressLine2: [{ key: 'required', message: 'validation.addressLine2Required' }],
		addressLine3: [{ key: 'required', message: 'validation.addressLine3Required' }],
		city: [{ key: 'required', message: 'validation.cityRequired' }],
		stateProvince: [{ key: 'required', message: 'validation.stateProvinceRequired' }],
		postalCode: [{ key: 'required', message: 'validation.postalCodeRequired' }],
	};

	readonly countrySelectOptions = computed<ISelectOption[]>(() => [
		{ label: '', value: '' },
		...this.countryOptions().flatMap((item) => {
			const value = (item.value ?? '').toUpperCase();
			if (!value) return [];
			return [{ label: item.label ?? value, value }];
		}),
	]);

	constructor() {
		this.pickListFacade.getPickList(['country', 'locationRegion']);
		this.pickListFacade.picklist$
			.pipe(takeUntilDestroyed())
			.subscribe((picklists) => {
				const mapped: Record<string, PickListItem[]> = {};
				picklists.forEach((list) => {
					if (list?.name) {
						mapped[list.name.toLowerCase()] = list.items ?? [];
					}
				});
				this.picklists.set(mapped);
				this.countryOptions.set(this.picklists()['country'] ?? []);
				this.regionOptions.set(this.picklists()['locationregion'] ?? []);
			});

		this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
			this.updateConditionalValidators();
			this.valueChange.emit(this.mapFormValueToProject(value));
			this.validityChange.emit(this.form.valid);
		});

		effect(() => {
			const draft = this.project();
			const jobsiteAddress = draft.jobsiteAddress ?? {};
			this.form.patchValue(
				{
					region: jobsiteAddress.region ?? null,
					addressLine1: jobsiteAddress.addressLine1 ?? null,
					addressLine2: jobsiteAddress.addressLine2 ?? null,
					addressLine3: jobsiteAddress.addressLine3 ?? null,
					city: jobsiteAddress.city ?? null,
					stateProvince: jobsiteAddress.stateProvince ?? null,
					postalCode: jobsiteAddress.postalCode ?? null,
					country: jobsiteAddress.country ?? null,
				},
				{ emitEvent: false }
			);
			this.updateConditionalValidators();
			this.validityChange.emit(this.form.valid);
		});
	}

	private updateConditionalValidators(): void {
		const anyFilled = this.locationFields.some((key) => {
			const v = this.form.controls[key].value;
			return v !== null && v !== '';
		});
		this.isAnyFieldFilled.set(anyFilled);
		this.locationFields.forEach((key) => {
			const control = this.form.controls[key];
			if (anyFilled) {
				control.setValidators(Validators.required);
			} else {
				control.clearValidators();
			}
			control.updateValueAndValidity({ emitEvent: false });
		});
		this.form.updateValueAndValidity({ emitEvent: false });
	}

	getFeedback(controlName: LocationControlName, t: (key: string) => string): IInputFeedbackProp | undefined {
		const control = this.form.controls[controlName];
		if (!control || !(control.dirty || control.touched) || !control.errors) {
			return undefined;
		}
		const messages = this.validationMessages[controlName] ?? [];
		for (const message of messages) {
			if (control.hasError(message.key)) {
				return { level: 'error', message: t(message.message) };
			}
		}
		return { level: 'error' };
	}

	markAllAsTouched(): void {
		this.form.markAllAsTouched();
		this.validityChange.emit(this.form.valid);
	}

	private mapFormValueToProject(value: LocationFormGroup['value']): Partial<ProjectWizardDraft> {
		return {
			jobsiteAddress: {
				region: value.region ?? null,
				addressLine1: value.addressLine1 ?? null,
				addressLine2: value.addressLine2 ?? null,
				addressLine3: value.addressLine3 ?? null,
				city: value.city ?? null,
				stateProvince: value.stateProvince ?? null,
				postalCode: value.postalCode ?? null,
				country: value.country ?? null,
			},
		};
	}
}
