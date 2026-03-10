import { CommonModule } from '@angular/common';
import { Component, effect, inject, input, InputSignal, output, signal } from '@angular/core';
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
	imports: [CommonModule, ReactiveFormsModule, TranslocoModule],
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
			this.form.updateValueAndValidity({ emitEvent: false });
			this.validityChange.emit(this.form.valid);
		});
	}

	private mapFormValueToProject(value: LocationFormGroup['value']): Partial<ProjectWizardDraft> {
		return {
			jobsiteAddress: {
				region: value.region ?? undefined,
				addressLine1: value.addressLine1 ?? undefined,
				addressLine2: value.addressLine2 ?? undefined,
				addressLine3: value.addressLine3 ?? undefined,
				city: value.city ?? undefined,
				stateProvince: value.stateProvince ?? undefined,
				postalCode: value.postalCode ?? undefined,
				country: value.country ?? undefined,
			},
		};
	}
}
