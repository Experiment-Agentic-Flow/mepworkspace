import { CommonModule } from '@angular/common';
import { Component, effect, inject, input, InputSignal, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
	FormBuilder,
	FormControl,
	FormGroup,
	ReactiveFormsModule,
	Validators,
} from '@angular/forms';
import { Project } from '@hcworkspace/fabui/projects/models';

type ProjectSightMode = 'create' | 'link';
type TrimbleConnectMode = 'create' | 'link';
type IntegrationsFormGroup = FormGroup<{
	projectSightMode: FormControl<ProjectSightMode>;
	projectSightPortfolio: FormControl<string | null>;
	trimbleConnectMode: FormControl<TrimbleConnectMode>;
	autoSyncAccess: FormControl<boolean>;
}>;
@Component({
	selector: 'fabui-project-wizard-integrations',
	standalone: true,
	imports: [CommonModule, ReactiveFormsModule],
	templateUrl: './project-wizard-integrations.component.html',
	styleUrls: ['./project-wizard-integrations.component.scss'],
})
export class ProjectWizardIntegrationsComponent {
	readonly project: InputSignal<Partial<Project>> = input.required<Partial<Project>>();

	readonly valueChange = output<Partial<Project>>();
	readonly validityChange = output<boolean>();

	private readonly formBuilder = inject(FormBuilder);

	readonly projectSightModes: ReadonlyArray<ProjectSightMode> = ['create', 'link'];
	readonly trimbleConnectModes: ReadonlyArray<TrimbleConnectMode> = ['create', 'link'];

	readonly form: IntegrationsFormGroup = this.formBuilder.group({
		projectSightMode: this.formBuilder.control<ProjectSightMode>('create', {
			nonNullable: true,
			validators: [Validators.required],
		}),
		projectSightPortfolio: this.formBuilder.control<string | null>(null),
		trimbleConnectMode: this.formBuilder.control<TrimbleConnectMode>('create', {
			nonNullable: true,
			validators: [Validators.required],
		}),
		autoSyncAccess: this.formBuilder.control<boolean>(false, {
			nonNullable: true,
			validators: [Validators.requiredTrue],
		}),
	});

	constructor() {
		this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
			this.valueChange.emit(this.mapFormValueToProject(value));
			this.validityChange.emit(this.form.valid);
		});

		effect(() => {
			const draft = this.project();
			this.form.patchValue(
				{
					projectSightMode: draft.projectSightMode ?? 'create',
					projectSightPortfolio: draft.projectSightPortfolio ?? null,
					trimbleConnectMode: draft.trimbleConnectMode ?? 'create',
					autoSyncAccess: draft.autoSyncAccess ?? false,
				},
				{ emitEvent: false }
			);
			this.form.updateValueAndValidity({ emitEvent: false });
			this.validityChange.emit(this.form.valid);
		});
	}

	integrationModeLabel(mode: ProjectSightMode): string {
		return mode === 'create' ? 'Create new project' : 'Link existing project';
	}

	connectModeLabel(mode: TrimbleConnectMode): string {
		return mode === 'create' ? 'Create new workspace' : 'Link existing workspace';
	}

	private mapFormValueToProject(value: IntegrationsFormGroup['value']): Partial<Project> {
		return {
			projectSightMode: value.projectSightMode ?? 'create',
			projectSightPortfolio: value.projectSightPortfolio ?? undefined,
			trimbleConnectMode: value.trimbleConnectMode ?? 'create',
			autoSyncAccess: !!value.autoSyncAccess,
		};
	}
}
