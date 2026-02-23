import { Component, effect, inject, input, InputSignal, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Project } from '@hcworkspace/fabui/projects/models';
import {
  ModusWcRadio,
  ModusWcCheckbox,
  ModusWcTextInput,
  ModusWcSelect,
} from '@trimble-oss/moduswebcomponents-angular';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';

type ProjectSightMode = 'create' | 'link';
type TrimbleConnectMode = 'create' | 'link';
type IntegrationLinkCandidate = {
  id: string;
  displayName: string;
};
type IntegrationsFormGroup = FormGroup<{
  projectSightMode: FormControl<ProjectSightMode>;
  projectSightPortfolio: FormControl<string | null>;
  trimbleConnectMode: FormControl<TrimbleConnectMode>;
  autoSyncAccess: FormControl<boolean>;
  trimbleConnectLinkedWorkspaceId: FormControl<string | null>;
  projectSightLinkedProjectId: FormControl<string | null>;
}>;
@Component({
  selector: 'fabui-project-wizard-integrations',
  standalone: true,
  imports: [ReactiveFormsModule, ModusWcRadio, ModusWcCheckbox, ModusWcTextInput, ModusWcSelect, TranslocoModule],
  templateUrl: './project-wizard-integrations.component.html',
  styleUrls: ['./project-wizard-integrations.component.scss'],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class ProjectWizardIntegrationsComponent {
  readonly project: InputSignal<Partial<Project>> = input.required<Partial<Project>>();

  readonly valueChange = output<Partial<Project>>();
  readonly validityChange = output<boolean>();

  private readonly formBuilder = inject(FormBuilder);
  private readonly transloco = inject(TranslocoService);

  readonly projectSightModes: ReadonlyArray<ProjectSightMode> = ['create', 'link'];
  readonly trimbleConnectModes: ReadonlyArray<TrimbleConnectMode> = ['create', 'link'];
  readonly autoSyncAccessLabel = this.transloco.translate('projects.wizard.steps.integrations.autoSyncAccessLabel');
  readonly projectSightPortfolioLabel = this.transloco.translate(
    'projects.wizard.steps.integrations.projectSightPortfolioLabel'
  );
  readonly projectSightPortfolioPlaceholder = this.transloco.translate(
    'projects.wizard.steps.integrations.projectSightPortfolioPlaceholder'
  );
  readonly trimbleConnectLinkCandidates: ReadonlyArray<IntegrationLinkCandidate> = [
    { id: 'tc-workspace-100', displayName: 'Main Fabrication Workspace' },
    { id: 'tc-workspace-208', displayName: 'Prefabrication West Workspace' },
  ];
  readonly projectSightLinkCandidates: ReadonlyArray<IntegrationLinkCandidate> = [
    { id: 'ps-project-500', displayName: 'ProjectSight Retrofit Downtown' },
    { id: 'ps-project-812', displayName: 'ProjectSight Hospital Expansion' },
  ];
  readonly linkSelectPlaceholder = {
    label: this.transloco.translate('projects.wizard.steps.integrations.selectAnOption'),
    value: '',
  } as const;
  readonly trimbleConnectSelectOptions = [
    this.linkSelectPlaceholder,
    ...this.trimbleConnectLinkCandidates.map(({ id, displayName }) => ({
      label: displayName,
      value: id,
    })),
  ];
  readonly projectSightSelectOptions = [
    this.linkSelectPlaceholder,
    ...this.projectSightLinkCandidates.map(({ id, displayName }) => ({
      label: displayName,
      value: id,
    })),
  ];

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
    }),
    trimbleConnectLinkedWorkspaceId: this.formBuilder.control<string | null>(null),
    projectSightLinkedProjectId: this.formBuilder.control<string | null>(null),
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
          trimbleConnectLinkedWorkspaceId: draft.trimbleConnectLinkedWorkspaceId ?? null,
          projectSightLinkedProjectId: draft.projectSightLinkedProjectId ?? null,
        },
        { emitEvent: false }
      );
      this.syncTrimbleConnectLinkingState(this.form.controls.trimbleConnectMode.value, false);
      this.syncProjectSightLinkingState(this.form.controls.projectSightMode.value, false);
      this.form.updateValueAndValidity({ emitEvent: false });
      this.validityChange.emit(this.form.valid);
    });
  }

  integrationModeLabel(mode: ProjectSightMode): string {
    return mode === 'create'
      ? this.transloco.translate('projects.wizard.steps.integrations.createNewProject')
      : this.transloco.translate('projects.wizard.steps.integrations.linkExistingProject');
  }

  connectModeLabel(mode: TrimbleConnectMode): string {
    return mode === 'create'
      ? this.transloco.translate('projects.wizard.steps.integrations.createNewWorkspace')
      : this.transloco.translate('projects.wizard.steps.integrations.linkExistingWorkspace');
  }

  onTrimbleConnectModeChange(mode: TrimbleConnectMode, event: CustomEvent<InputEvent>): void {
    if (this.isUnchecked(event)) {
      return;
    }

    this.form.controls.trimbleConnectMode.setValue(mode);
    this.form.controls.trimbleConnectMode.markAsDirty();
    this.form.controls.trimbleConnectMode.markAsTouched();
    this.syncTrimbleConnectLinkingState(mode);
  }

  onProjectSightModeChange(mode: ProjectSightMode, event: CustomEvent<InputEvent>): void {
    if (this.isUnchecked(event)) {
      return;
    }

    this.form.controls.projectSightMode.setValue(mode);
    this.form.controls.projectSightMode.markAsDirty();
    this.form.controls.projectSightMode.markAsTouched();
    this.syncProjectSightLinkingState(mode);
  }

  onAutoSyncAccessChange(event: CustomEvent<InputEvent>): void {
    const inputEvent = event.detail;
    const isChecked =
      inputEvent?.target instanceof HTMLInputElement
        ? inputEvent.target.checked
        : this.form.controls.autoSyncAccess.value;

    this.form.controls.autoSyncAccess.setValue(isChecked);
    this.form.controls.autoSyncAccess.markAsDirty();
    this.form.controls.autoSyncAccess.markAsTouched();
  }

  onProjectSightPortfolioChange(event: CustomEvent<InputEvent>): void {
    const inputEvent = event.detail;
    const value =
      inputEvent?.target instanceof HTMLInputElement
        ? inputEvent.target.value
        : this.form.controls.projectSightPortfolio.value;

    this.form.controls.projectSightPortfolio.setValue(value);
    this.form.controls.projectSightPortfolio.markAsDirty();
    this.form.controls.projectSightPortfolio.markAsTouched();
  }

  onTrimbleConnectLinkedWorkspaceChange(event: CustomEvent<InputEvent>): void {
    const value = this.extractSelectValue(event, this.form.controls.trimbleConnectLinkedWorkspaceId.value);
    this.form.controls.trimbleConnectLinkedWorkspaceId.setValue(value);
    this.form.controls.trimbleConnectLinkedWorkspaceId.markAsDirty();
    this.form.controls.trimbleConnectLinkedWorkspaceId.markAsTouched();
  }

  onProjectSightLinkedProjectChange(event: CustomEvent<InputEvent>): void {
    const value = this.extractSelectValue(event, this.form.controls.projectSightLinkedProjectId.value);
    this.form.controls.projectSightLinkedProjectId.setValue(value);
    this.form.controls.projectSightLinkedProjectId.markAsDirty();
    this.form.controls.projectSightLinkedProjectId.markAsTouched();
  }

  private isUnchecked(event: CustomEvent<InputEvent>): boolean {
    const inputEvent = event.detail;
    if (inputEvent?.target instanceof HTMLInputElement) {
      return !inputEvent.target.checked;
    }

    return false;
  }

  private extractSelectValue(event: CustomEvent<InputEvent>, fallback: string | null): string | null {
    const inputEvent = event.detail;
    if (inputEvent?.target instanceof HTMLSelectElement) {
      return inputEvent.target.value || null;
    }

    return fallback;
  }

  private syncTrimbleConnectLinkingState(mode: TrimbleConnectMode, emitEvent = true): void {
    const linkedWorkspaceControl = this.form.controls.trimbleConnectLinkedWorkspaceId;
    if (mode === 'link') {
      linkedWorkspaceControl.setValidators([Validators.required]);
    } else {
      linkedWorkspaceControl.reset(null, { emitEvent });
      linkedWorkspaceControl.setValidators(null);
    }
    linkedWorkspaceControl.updateValueAndValidity({ emitEvent });
  }

  private syncProjectSightLinkingState(mode: ProjectSightMode, emitEvent = true): void {
    const linkedProjectControl = this.form.controls.projectSightLinkedProjectId;
    const portfolioControl = this.form.controls.projectSightPortfolio;
    if (mode === 'link') {
      linkedProjectControl.setValidators([Validators.required]);
      portfolioControl.reset(null, { emitEvent });
      portfolioControl.setValidators(null);
    } else {
      linkedProjectControl.reset(null, { emitEvent });
      linkedProjectControl.setValidators(null);
      portfolioControl.setValidators([Validators.required]);
    }
    linkedProjectControl.updateValueAndValidity({ emitEvent });
    portfolioControl.updateValueAndValidity({ emitEvent });
  }

  private mapFormValueToProject(value: IntegrationsFormGroup['value']): Partial<Project> {
    return {
      projectSightMode: value.projectSightMode ?? 'create',
      projectSightPortfolio: value.projectSightPortfolio ?? undefined,
      trimbleConnectMode: value.trimbleConnectMode ?? 'create',
      autoSyncAccess: !!value.autoSyncAccess,
      trimbleConnectLinkedWorkspaceId: value.trimbleConnectLinkedWorkspaceId ?? undefined,
      projectSightLinkedProjectId: value.projectSightLinkedProjectId ?? undefined,
    };
  }
}
