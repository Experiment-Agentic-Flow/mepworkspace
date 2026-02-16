import { Component, computed, effect, inject, input, InputSignal, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Project, ProjectPriority, ProjectStatus, TDateISO } from '@hcworkspace/fabui/projects/models';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';

type BasicsFormGroup = FormGroup<{
  name: FormControl<string>;
  prefix: FormControl<string | null>;
  sequence: FormControl<string | null>;
  suffix: FormControl<string | null>;
  description: FormControl<string | null>;
  status: FormControl<ProjectStatus>;
  priority: FormControl<ProjectPriority>;
  startDate: FormControl<TDateISO | null>;
  endDate: FormControl<TDateISO | null>;
  projectType: FormControl<string | null>;
  materialType: FormControl<string | null>;
  budget: FormControl<number | null>;
}>;

@Component({
  selector: 'fabui-project-wizard-basics',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule],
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
  readonly project: InputSignal<Partial<Project>> = input.required<Partial<Project>>();

  readonly valueChange = output<Partial<Project>>();
  readonly validityChange = output<boolean>();

  private readonly formBuilder = inject(FormBuilder);
  private readonly translocoService = inject(TranslocoService);

  readonly statuses = Object.values(ProjectStatus);
  readonly priorities = Object.values(ProjectPriority);

  readonly form: BasicsFormGroup = this.formBuilder.group({
    name: this.formBuilder.control<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    prefix: this.formBuilder.control<string | null>(null),
    sequence: this.formBuilder.control<string | null>(null),
    suffix: this.formBuilder.control<string | null>(null),
    description: this.formBuilder.control<string | null>(null),
    status: this.formBuilder.control<ProjectStatus>(ProjectStatus.Planning, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    priority: this.formBuilder.control<ProjectPriority>(ProjectPriority.Medium, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    startDate: this.formBuilder.control<TDateISO | null>(null, { validators: [Validators.required] }),
    endDate: this.formBuilder.control<TDateISO | null>(null),
    projectType: this.formBuilder.control<string | null>(null),
    materialType: this.formBuilder.control<string | null>(null),
    budget: this.formBuilder.control<number | null>(null, { validators: [Validators.min(0)] }),
  });

  readonly projectNumber = computed(() => this.composeProjectNumber());

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      this.valueChange.emit(this.mapFormValueToProject(value));
      this.validityChange.emit(this.form.valid);
    });

    effect(() => {
      const draft = this.project();
      this.form.patchValue(
        {
          name: draft.name ?? '',
          prefix: draft.prefix ?? null,
          sequence: draft.sequence ?? null,
          suffix: draft.suffix ?? null,
          description: draft.description ?? null,
          status: draft.status ?? ProjectStatus.Planning,
          priority: draft.priority ?? ProjectPriority.Medium,
          startDate: draft.startDate ?? null,
          endDate: draft.endDate ?? null,
          projectType: draft.projectType ?? null,
          materialType: draft.materialType ?? null,
          budget: draft.budget ?? null,
        },
        { emitEvent: false }
      );
      this.form.updateValueAndValidity({ emitEvent: false });
      this.validityChange.emit(this.form.valid);
    });
  }

  statusLabel(status: ProjectStatus): string {
    switch (status) {
      case ProjectStatus.Active:
        return this.translocoService.translate('projects.status.ACTIVE');
      case ProjectStatus.OnHold:
        return this.translocoService.translate('projects.status.ON_HOLD');
      case ProjectStatus.Completed:
        return this.translocoService.translate('projects.status.COMPLETED');
      case ProjectStatus.Planning:
      default:
        return this.translocoService.translate('projects.status.PLANNING');
    }
  }

  priorityLabel(priority: ProjectPriority): string {
    switch (priority) {
      case ProjectPriority.Low:
        return this.translocoService.translate('projects.priority.LOW');
      case ProjectPriority.Medium:
        return this.translocoService.translate('projects.priority.MEDIUM');
      case ProjectPriority.High:
        return this.translocoService.translate('projects.priority.HIGH');
      case ProjectPriority.Critical:
        return this.translocoService.translate('projects.priority.CRITICAL');
      default:
        return priority;
    }
  }

  private mapFormValueToProject(value: BasicsFormGroup['value']): Partial<Project> {
    const budgetControlValue = value.budget;
    const normalizedBudget = this.normalizeBudget(budgetControlValue);

    return {
      name: value.name ?? '',
      prefix: value.prefix ?? undefined,
      sequence: value.sequence ?? undefined,
      suffix: value.suffix ?? undefined,
      number: this.composeProjectNumber(value),
      description: value.description ?? undefined,
      status: value.status ?? ProjectStatus.Planning,
      priority: value.priority ?? ProjectPriority.Medium,
      startDate: value.startDate ?? undefined,
      endDate: value.endDate ?? undefined,
      projectType: value.projectType ?? undefined,
      materialType: value.materialType ?? undefined,
      budget: normalizedBudget,
    };
  }

  private composeProjectNumber(formValue: BasicsFormGroup['value'] = this.form.value): string | undefined {
    const parts = [formValue.prefix?.trim() ?? '', formValue.sequence?.trim() ?? '', formValue.suffix?.trim() ?? '']
      .filter((part) => part !== '')
      .map((part) => part.toUpperCase());
    return parts.length > 0 ? parts.join('-') : undefined;
  }

  private normalizeBudget(rawValue: number | string | null | undefined): number | undefined {
    if (rawValue === null || rawValue === undefined || rawValue === '') {
      return undefined;
    }
    const parsed = typeof rawValue === 'number' ? rawValue : Number(rawValue);
    return Number.isFinite(parsed) ? parsed : undefined;
  }
}
