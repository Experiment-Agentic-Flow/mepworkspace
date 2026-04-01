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
import {
	getProjectColors,
	isLightColor,
	ProjectColor,
	ProjectPriority,
	ProjectStatus,
} from '@hcworkspace/fabui/projects/model';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { PickListItem, PickListName } from '@hcworkspace/fabui/shared/picklist/model';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';
import { ProjectWizardDraft } from '../project-wizard/project-wizard.models';

import { TDateISODate, TDateISODateTime } from '@hcworkspace/fabui/shared/common/model';

import { ModusWcFileDropzone } from '@trimble-oss/moduswebcomponents-angular';
import { ColorPickerModule } from 'ngx-color-picker';

type BasicsFormGroup = FormGroup<{
	name: FormControl<string>;
	prefix: FormControl<string | null>;
	sequence: FormControl<string | null>;
	suffix: FormControl<string | null>;
  number: FormControl<string | null>;
	description: FormControl<string | null>;
	status: FormControl<string>;
	priority: FormControl<string>;
	startDate: FormControl<TDateISODate | null>;
	estimatedCompletion: FormControl<TDateISODate | null>;
	projectType: FormControl<string | null>;
	materialType: FormControl<string | null>;
	assignedShop: FormControl<string | null>;
  color: FormControl<string | null>;
  projectPhoto: FormControl<string | null>;
}>;

@Component({
	selector: 'fabui-project-wizard-basics',
	standalone: true,
	imports: [CommonModule, ReactiveFormsModule, TranslocoModule, ModusWcFileDropzone, ColorPickerModule],
	providers: [
		{
			provide: TRANSLOCO_SCOPE,
			useFactory: featureScopeFactory,
			multi: true,
		},
	],
	templateUrl: './project-wizard-basics.component.html',
	styleUrls: ['./project-wizard-basics.component.scss'],
})
export class ProjectWizardBasicsComponent {
	readonly project: InputSignal<Partial<ProjectWizardDraft>> = input.required<Partial<ProjectWizardDraft>>();

	readonly valueChange = output<Partial<ProjectWizardDraft>>();
	readonly validityChange = output<boolean>();

	private readonly formBuilder = inject(FormBuilder);
	private readonly pickListFacade = inject(PickListFacade);

	readonly statuses = Object.values(ProjectStatus);
	readonly priorities = Object.values(ProjectPriority);
	readonly picklists = signal<Record<string, PickListItem[]>>({});
	readonly form: BasicsFormGroup = this.formBuilder.group({
		name: this.formBuilder.control<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)]
    }),
		prefix: this.formBuilder.control<string | null>(null),
		sequence: this.formBuilder.control<string | null>(null),
		suffix: this.formBuilder.control<string | null>(null),
    number: this.formBuilder.control<string | null>({ value: null, disabled: true }),
		description: this.formBuilder.control<string | null>(null, {
			validators: [Validators.required],
		}),
		status: this.formBuilder.control<string>(ProjectStatus.Planning, {
			nonNullable: true,
			validators: [Validators.required],
		}),
		priority: this.formBuilder.control<string>(ProjectPriority.Medium, {
			nonNullable: true,
			validators: [Validators.required],
		}),
		startDate: this.formBuilder.control<TDateISODate | null>(null, { validators: [Validators.required] }),
		estimatedCompletion: this.formBuilder.control<TDateISODate | null>(null),
		projectType: this.formBuilder.control<string | null>(null, {
			validators: [Validators.required],
		}),
		materialType: this.formBuilder.control<string | null>(null, {
			validators: [Validators.required],
		}),
		assignedShop: this.formBuilder.control<string | null>(null),
    color: this.formBuilder.control<string | null>(null),
    projectPhoto: this.formBuilder.control<string | null>(null),
	});

	readonly statusOptions = computed(() => this.buildOptions('status', this.buildStatusFallback()));
	readonly priorityOptions = computed(() => this.buildOptions('priority', this.buildPriorityFallback()));
	readonly projectTypeOptions = computed(() => this.buildOptions('projectType'));
	readonly materialTypeOptions = computed(() => this.buildOptions('materialType'));
	readonly shopOptions = computed(() => this.buildOptions('shopOption'));
	readonly projectColors: ProjectColor[] = getProjectColors();
	readonly isLightColor = isLightColor;

	constructor() {
		this.pickListFacade.getPickList(['status', 'priority', 'projectType', 'materialType', 'shopOption']);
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
			});

		this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
			const projectNumber = this.composeProjectNumber(value) ?? null;
			this.form.patchValue({ number: projectNumber }, { emitEvent: false });
			this.valueChange.emit(this.mapFormValueToProject(value));
			this.validityChange.emit(this.form.valid);
		});

		effect(() => {
			const draft = this.project();
			//--- convert ISO UTC date strings to yyyy-mm-dd for date input fields
			let localISOStartDate: TDateISODate | null = null;
			if (draft.startDate) {
				const dateObject = new Date(draft.startDate);
				localISOStartDate = this.inputValueFromDateObject(dateObject) as TDateISODate;
			}
			let localISOEstimatedCompletion: TDateISODate | null = null;
			if (draft.estimatedCompletion) {
				const dateObject = new Date(draft.estimatedCompletion);
				localISOEstimatedCompletion = this.inputValueFromDateObject(dateObject) as TDateISODate;
			}
			const prefix = draft.prefix ?? null;
			const sequence = draft.sequence ?? null;
			const suffix = draft.suffix ?? null;
			const number = this.composeProjectNumber({
				...this.form.value,
				prefix,
				sequence,
				suffix,
			}) ?? null;
			this.form.patchValue(
				{
					name: draft.name ?? '',
					prefix,
					sequence,
					suffix,
					number,
					description: draft.description ?? null,
					status: draft.status ?? ProjectStatus.Planning,
					priority: draft.priority ?? ProjectPriority.Medium,
					startDate: localISOStartDate,
					estimatedCompletion: localISOEstimatedCompletion,
					projectType: draft.projectType ?? null,
					materialType: draft.materialType ?? null,
					assignedShop: draft.assignedShop ?? null,
					color: draft.color ?? null,
					projectPhoto: draft.projectPhoto ?? null,
				},
				{ emitEvent: false }
			);
			this.form.updateValueAndValidity({ emitEvent: false });
			this.validityChange.emit(this.form.valid);
		});
	}

	//--- get yyyy-mm-dd from (local) Date object for date input
	inputValueFromDateObject(date: Date): string {
		let d = new Date(date), month = '' + (d.getMonth() + 1), day = '' + d.getDate(), year = d.getFullYear();
		if (month.length < 2) { month = '0' + month; }
		if (day.length < 2) { day = '0' + day; }
		return [year, month, day].join('-');
	}

	private mapFormValueToProject(value: BasicsFormGroup['value']): Partial<ProjectWizardDraft> {
		//--- convert local yyyy-mm-dd to ISO UTC suitable for backend storage
    let utcStartDate: TDateISODateTime | null = null;
		if (value.startDate) {
			const dateObject = new Date(value.startDate);
			dateObject.setHours(0, 0, 0, 0); //set to local midnight
			utcStartDate = dateObject.toISOString() as TDateISODateTime;
		}
		let utcEstimatedCompletion: TDateISODateTime | null = null;
		if (value.estimatedCompletion) {
			const dateObject = new Date(value.estimatedCompletion);
			dateObject.setHours(0, 0, 0, 0); //set to local midnight
			utcEstimatedCompletion = dateObject.toISOString() as TDateISODateTime;
		}
		return {
			name: value.name ?? '',
			prefix: value.prefix ?? undefined,
			sequence: value.sequence ?? undefined,
			suffix: value.suffix ?? undefined,
			number: this.composeProjectNumber(value),
			description: value.description ?? undefined,
			status: value.status ?? ProjectStatus.Planning,
			priority: value.priority ?? ProjectPriority.Medium,
			startDate: utcStartDate,
			estimatedCompletion: utcEstimatedCompletion,
			projectType: value.projectType ?? undefined,
			materialType: value.materialType ?? undefined,
			assignedShop: value.assignedShop ?? undefined,
      color: value.color ?? undefined,
      projectPhoto: value.projectPhoto ?? null,
		};
	}

	private composeProjectNumber(formValue: BasicsFormGroup['value'] = this.form.value): string | undefined {
		const parts = [formValue.prefix?.trim() ?? '', formValue.sequence?.trim() ?? '', formValue.suffix?.trim() ?? '']
			.filter((part) => part !== '')
			.map((part) => part.toUpperCase());
		return parts.length > 0 ? parts.join('-') : undefined;
	}

	private buildOptions(name: PickListName, fallback: PickListItem[] = []): PickListItem[] {
		const key = name.toLowerCase();
		const items = this.picklists()[key] ?? [];
		return items.length > 0 ? items : fallback;
	}

	private buildStatusFallback(): PickListItem[] {
		return this.statuses.map((status) => ({
			value: status,
		}));
	}

	private buildPriorityFallback(): PickListItem[] {
		return this.priorities.map((priority) => ({
			value: priority,
		}));
	}

	onPhotoChange(event: CustomEvent<FileList>): void {
		const files = event.detail;
		const file = files?.item(0) ?? null;
		if (!file) {
			this.form.patchValue({ projectPhoto: null });
			return;
		}

		if (!file.type.toLowerCase().startsWith('image/')) {
			this.form.patchValue({ projectPhoto: null });
			return;
		}

		const reader = new FileReader();
		reader.onload = () => {
			const result = typeof reader.result === 'string' ? reader.result : '';
			this.form.patchValue({ projectPhoto: result || null });
		};
		reader.onerror = () => {
			this.form.patchValue({ projectPhoto: null });
		};
		reader.readAsDataURL(file);
	}

  onPhotoPreviewClick(event: Event): void {
    //event.stopPropagation();
    /*
    if (this.form.get('projectPhoto')?.value) {
      this.form.patchValue({ projectPhoto: null });
    }
    */
  }

  onPhotoDeleteClick(event: Event): void {
    //event.stopPropagation();
    this.form.patchValue({ projectPhoto: null });
  }

	onColorChange(color: string): void {
		const value = (color ?? '').trim();
		this.form.patchValue({
			color: value || null,
		});
	}

	onColorInput(event: Event): void {
		const value = (event.target as HTMLInputElement | null)?.value?.trim() ?? '';
		this.form.patchValue({
			color: value || null,
		});
	}

	onPaletteColorSelect(hex: string): void {
		this.onColorChange(hex);
	}



}
