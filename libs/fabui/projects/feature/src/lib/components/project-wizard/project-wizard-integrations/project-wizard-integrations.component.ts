import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, input, InputSignal, OnInit, output, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectsFacade as FabuiProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { TCProject } from '@hcworkspace/fabui/projects/model';
import { ProjectsFacade as SharedProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Project as SharedProject } from '@hcworkspace/shared/platform/projects/model';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import {
  ModusWcCheckbox,
  ModusWcRadio,
  ModusWcSelect,
  ModusWcTextInput,
} from '@trimble-oss/moduswebcomponents-angular';
import { featureScopeFactory } from '../../../transloco.scope';
import { ProjectWizardDraft } from '../project-wizard/project-wizard.models';

type ProjectSightMode = 'none' | 'create' | 'link';
type TrimbleConnectMode = 'create' | 'link';
type IntegrationsFormGroup = FormGroup<{
  projectSightMode: FormControl<ProjectSightMode>;
  projectSightPortfolio: FormControl<string | null>;
  trimbleConnectMode: FormControl<TrimbleConnectMode>;
  autoSyncAccess: FormControl<boolean>;
  trimbleConnectLinkedProjectId: FormControl<string | null>;
  projectSightLinkedProjectId: FormControl<string | null>;
}>;
@Component({
  selector: 'fabui-project-wizard-integrations',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ModusWcRadio,
    ModusWcCheckbox,
    ModusWcTextInput,
    ModusWcSelect,
    TranslocoModule,
  ],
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
export class ProjectWizardIntegrationsComponent implements OnInit {
  readonly tcProjects = signal<TCProject[]>([]);
  readonly sharedProjects = signal<SharedProject[]>([]);
  readonly project: InputSignal<Partial<ProjectWizardDraft>> = input.required<Partial<ProjectWizardDraft>>();

  readonly valueChange = output<Partial<ProjectWizardDraft>>();
  readonly validityChange = output<boolean>();

  private readonly formBuilder = inject(FormBuilder);
  private readonly projectsFacade = inject(FabuiProjectsFacade);
  private readonly sharedProjectsFacade = inject(SharedProjectsFacade);
  private readonly getTcProjectsCorrelation = 'projects.get-tc-projects';
  private readonly lastHydratedProjectId = signal<string | undefined>(undefined);

  // Holds the confirmed (persisted) Trimble Connect project ID. Updated only on updateProjectSuccess$.
  readonly confirmedTrimbleProjectId = signal<string | null>(null);
  readonly isChoosingTrimbleConnectProject = signal(false);

  // Resolve currently linked project ID from draft.
  readonly linkedProjectIdFromDraft = computed(() => this.resolveLinkedTrimbleProjectId(this.project()));

  // Show chooser if manually opened OR if no project is linked (confirmed state only).
  readonly showTrimbleConnectChooser = computed(() => {
    const confirmedId = this.confirmedTrimbleProjectId();
    return this.isChoosingTrimbleConnectProject() || !confirmedId;
  });
  readonly connectedTrimbleProjectName = computed(() => {
    // Display only the confirmed (persisted) project ID, not draft changes.
    const linkedProjectId = this.confirmedTrimbleProjectId();
    if (!linkedProjectId) {
      return null;
    }

    // Try to resolve name from shared projects first, then Trimble Connect projects, fallback to ID.
    const sharedProjectMatch = this.sharedProjects().find((project) => project.id === linkedProjectId);
    if (sharedProjectMatch?.name) {
      return sharedProjectMatch.name;
    }

    const tcProjectMatch = this.tcProjects().find((project) => project.id === linkedProjectId);
    return tcProjectMatch?.name ?? linkedProjectId;
  });

  readonly projectSightModes: ReadonlyArray<ProjectSightMode> = ['none', 'create', 'link'];
  readonly trimbleConnectModes: ReadonlyArray<TrimbleConnectMode> = ['create', 'link'];

  readonly form: IntegrationsFormGroup = this.formBuilder.group({
    projectSightMode: this.formBuilder.control<ProjectSightMode>('none', {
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
    trimbleConnectLinkedProjectId: this.formBuilder.control<string | null>(null),
    projectSightLinkedProjectId: this.formBuilder.control<string | null>(null),
  });

  constructor() {
    this.sharedProjectsFacade.allUserProjects$.pipe(takeUntilDestroyed()).subscribe((projects) => {
      this.sharedProjects.set(projects ?? []);
    });

    this.projectsFacade.tcProjects$.pipe(takeUntilDestroyed()).subscribe((tcProjects) => {
      this.tcProjects.set(tcProjects ?? []);
    });

    this.projectsFacade.updateProjectSuccess$.pipe(takeUntilDestroyed()).subscribe(({ project }) => {
      const currentProjectId = this.project().id ?? undefined;
      if (!project?.id || !currentProjectId || project.id !== currentProjectId) {
        return;
      }

      this.confirmedTrimbleProjectId.set(project.trimbleConnect?.projectId ?? null);
      this.isChoosingTrimbleConnectProject.set(false);
    });

    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      this.valueChange.emit(this.mapFormValueToProject(value));
      this.validityChange.emit(this.form.valid);
    });

    effect(() => {
      const draft = this.project();
      const draftProjectId = draft.id ?? undefined;

      untracked(() => {
        // Reset chooser and sync confirmed state when project changes.
        if (this.lastHydratedProjectId() !== draftProjectId) {
          this.lastHydratedProjectId.set(draftProjectId);
          this.isChoosingTrimbleConnectProject.set(false);
          this.confirmedTrimbleProjectId.set(draft.trimbleConnect?.projectId ?? null);
        }
      });

      const linkedTrimbleProjectId = this.resolveLinkedTrimbleProjectId(draft);

      this.form.patchValue(
        {
          projectSightMode: draft.projectSightMode ?? 'none',
          projectSightPortfolio: draft.projectSightPortfolio ?? null,
          trimbleConnectMode: draft.trimbleConnectMode ?? (linkedTrimbleProjectId ? 'link' : 'create'),
          autoSyncAccess: draft.autoSyncAccess ?? false,
          trimbleConnectLinkedProjectId: linkedTrimbleProjectId,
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

  ngOnInit(): void {
    if (!this.resolveLinkedTrimbleProjectId(this.project())) {
      this.projectsFacade.getTCProjects(this.getTcProjectsCorrelation);
    }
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

  onTrimbleConnectLinkedProjectChange(event: CustomEvent<InputEvent>): void {
    const { trimbleConnectLinkedProjectId, trimbleConnectMode } = this.form.controls;
    const tcProjectId = this.extractSelectValue(event, trimbleConnectLinkedProjectId.value);

    trimbleConnectLinkedProjectId.setValue(tcProjectId);
    trimbleConnectLinkedProjectId.markAsDirty();
    trimbleConnectLinkedProjectId.markAsTouched();

    // Keep mode consistent with chooser selection, but avoid redundant dirty/touched updates.
    if (trimbleConnectMode.value !== 'link') {
      trimbleConnectMode.setValue('link');
      this.syncTrimbleConnectLinkingState('link');
    }
  }

  changeTrimbleConnectProject(): void {
    this.projectsFacade.getTCProjects(this.getTcProjectsCorrelation);
    this.form.patchValue(
      {
        trimbleConnectMode: 'link',
        trimbleConnectLinkedProjectId: null,
      },
      { emitEvent: false }
    );
    this.syncTrimbleConnectLinkingState('link', false);
    this.isChoosingTrimbleConnectProject.set(true);
  }

  cancelChangeTrimbleConnectProject(): void {
    // Restore to confirmed (persisted) state only, not draft.
    const confirmedTrimbleProjectId = this.confirmedTrimbleProjectId();
    const trimbleConnectMode: TrimbleConnectMode = confirmedTrimbleProjectId ? 'link' : 'create';
    const revertedFormValue = {
      ...this.form.getRawValue(),
      trimbleConnectMode,
      trimbleConnectLinkedProjectId: confirmedTrimbleProjectId,
    };

    this.isChoosingTrimbleConnectProject.set(false);

    this.form.patchValue(
      {
        trimbleConnectMode,
        trimbleConnectLinkedProjectId: confirmedTrimbleProjectId,
      },
      { emitEvent: false }
    );
    this.syncTrimbleConnectLinkingState(trimbleConnectMode, false);
    this.clearTrimbleConnectDirtyState();
    this.valueChange.emit(this.mapFormValueToProject(revertedFormValue));
  }

  onProjectSightLinkedProjectChange(event: CustomEvent<InputEvent>): void {
    const value = this.extractSelectValue(event, this.form.controls.projectSightLinkedProjectId.value);
    this.form.controls.projectSightLinkedProjectId.setValue(value);
    this.form.controls.projectSightLinkedProjectId.markAsDirty();
    this.form.controls.projectSightLinkedProjectId.markAsTouched();
  }

  buildSelectOptions(placeholderLabel: string) {
    return this.buildOptions(placeholderLabel, this.tcProjects());
  }

  // TODO: ProjectSight is currently hidden. Keep this explicit source method for when that flow is re-enabled.
  buildProjectSightSelectOptions(placeholderLabel: string) {
    return this.buildOptions(placeholderLabel, this.sharedProjects());
  }

  private buildOptions(placeholderLabel: string, projects: Array<{ id?: string | null; name?: string | null }>) {
    return [
      { label: placeholderLabel, value: '' },
      ...projects
        .filter((project): project is { id: string; name?: string | null } => typeof project.id === 'string' && project.id.length > 0)
        .map((project) => ({ label: project.name ?? project.id, value: project.id })),
    ];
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

  private resolveLinkedTrimbleProjectId(draft: Partial<ProjectWizardDraft>): string | null {
    return draft.trimbleConnectLinkedProjectId ?? draft.trimbleConnect?.projectId ?? null;
  }

  private clearTrimbleConnectDirtyState(): void {
    this.form.controls.trimbleConnectMode.markAsUntouched();
    this.form.controls.trimbleConnectMode.markAsPristine();
    this.form.controls.trimbleConnectLinkedProjectId.markAsUntouched();
    this.form.controls.trimbleConnectLinkedProjectId.markAsPristine();
  }

  private buildTrimbleConnectPayload(projectId: string | null): ProjectWizardDraft['trimbleConnect'] | null {
    if (!projectId) {
      return null;
    }

    const selectedProject = this.tcProjects().find((project) => project.id === projectId);
    const draftTrimbleConnect = this.project().trimbleConnect;

    return {
      projectId,
      region: selectedProject?.region ?? draftTrimbleConnect?.region ?? '',
    };
  }

  private syncTrimbleConnectLinkingState(mode: TrimbleConnectMode, emitEvent = true): void {
    const linkedProjectControl = this.form.controls.trimbleConnectLinkedProjectId;
    if (mode === 'link') {
      linkedProjectControl.setValidators([Validators.required]);
    } else {
      linkedProjectControl.reset(null, { emitEvent });
      linkedProjectControl.setValidators(null);
    }
    linkedProjectControl.updateValueAndValidity({ emitEvent });
  }

  private syncProjectSightLinkingState(mode: ProjectSightMode, emitEvent = true): void {
    const linkedProjectControl = this.form.controls.projectSightLinkedProjectId;
    const portfolioControl = this.form.controls.projectSightPortfolio;
    switch (mode) {
      case 'link':
        linkedProjectControl.setValidators([Validators.required]);
        portfolioControl.reset(null, { emitEvent });
        portfolioControl.setValidators(null);
        break;
      case 'create':
        linkedProjectControl.reset(null, { emitEvent });
        linkedProjectControl.setValidators(null);
        portfolioControl.setValidators([Validators.required]);
        break;
      default:
        linkedProjectControl.reset(null, { emitEvent });
        linkedProjectControl.setValidators(null);
        portfolioControl.reset(null, { emitEvent });
        portfolioControl.setValidators(null);
    }
    linkedProjectControl.updateValueAndValidity({ emitEvent });
    portfolioControl.updateValueAndValidity({ emitEvent });
  }

  private mapFormValueToProject(value: IntegrationsFormGroup['value']): Partial<ProjectWizardDraft> {
    const isLinkMode = value.trimbleConnectMode === 'link';
    const linkedProjectId = isLinkMode ? value.trimbleConnectLinkedProjectId ?? null : null;
    const trimbleConnect = isLinkMode && linkedProjectId ? this.buildTrimbleConnectPayload(linkedProjectId) : null;

    return {
      projectSightMode: value.projectSightMode ?? 'create',
      projectSightPortfolio: value.projectSightPortfolio ?? null,
      trimbleConnectMode: value.trimbleConnectMode ?? 'create',
      autoSyncAccess: !!value.autoSyncAccess,
      trimbleConnectLinkedProjectId: linkedProjectId,
      ...(trimbleConnect ? { trimbleConnect } : {}),
      projectSightLinkedProjectId: value.projectSightLinkedProjectId ?? null,
    };
  }
}
