import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  InputSignal,
  output,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectsFacade as FabuiProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project, TCProject } from '@hcworkspace/fabui/projects/models';
//import { ProjectsFacade as TcProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
//import { Project as TcProject } from '@hcworkspace/shared/platform/projects/model';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import {
  FabuiModusWcCheckbox,
  FabuiModusWcRadio,
  FabuiModusWcSelect,
  FabuiModusWcLabel,
} from '@hcworkspace/fabui/shared/common/ui';
import type { IInputFeedbackProp } from '@hcworkspace/fabui/shared/common/ui';
import { featureScopeFactory } from '../../../transloco.scope';
import { ModusWcButton, ModusWcAlert } from '@trimble-oss/moduswebcomponents-angular';

type TrimbleConnectMode = 'create' | 'link';
type IntegrationsFormGroup = FormGroup<{
  trimbleConnectMode: FormControl<TrimbleConnectMode>;
  autoSyncAccess: FormControl<boolean>;
  trimbleConnectLinkedProjectId: FormControl<string | null>;
}>;
type IntegrationsControlName = keyof IntegrationsFormGroup['controls'];
type FeedbackMessage = { key: string; message: string };
@Component({
  selector: 'fabui-project-wizard-integrations',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FabuiModusWcCheckbox,
    FabuiModusWcRadio,
    FabuiModusWcSelect,
    TranslocoModule,
    ModusWcButton,
    ModusWcAlert,
    FabuiModusWcLabel,
  ],
  templateUrl: './project-wizard-integrations.component.html',
  styleUrls: ['./project-wizard-integrations.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class ProjectWizardIntegrationsComponent {
  //readonly linkedTcProject = signal<TcProject | null>(null);
  readonly project: InputSignal<Partial<Project>> = input.required<Partial<Project>>();
  readonly initialProject = input<Partial<Project> | null>(null);

  readonly valueChange = output<Partial<Project>>();
  readonly validityChange = output<boolean>();

  private readonly formBuilder = inject(FormBuilder);
  private readonly projectsFacade = inject(FabuiProjectsFacade);
  //private readonly tcProjectsFacade = inject(TcProjectsFacade);

  readonly tcProjects = signal<TCProject[]>([]);
  readonly tcLoading = signal(false);
  readonly initialLinkedTrimbleConnect = signal<{
    projectId: string | null;
    name: string | null;
    region: string | null;
  } | null>(null);
  readonly editMode = computed(() => (this.project().id ? true : false));

  readonly editConfirmed = signal(false);
  readonly editConfirmationOpen = signal(false);
  readonly wasEditMode = signal(false);

  readonly trimbleConnectModes: ReadonlyArray<TrimbleConnectMode> = ['create', 'link'];
  private readonly validationMessages: Partial<Record<IntegrationsControlName, FeedbackMessage[]>> = {
    trimbleConnectLinkedProjectId: [{ key: 'required', message: 'validation.trimbleConnectProjectRequired' }],
  };

  readonly form: IntegrationsFormGroup = this.formBuilder.group({
    trimbleConnectMode: this.formBuilder.control<TrimbleConnectMode>('link', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    autoSyncAccess: this.formBuilder.control<boolean>(false, {
      nonNullable: true,
    }),
    trimbleConnectLinkedProjectId: this.formBuilder.control<string | null>(null),
  });

  constructor() {
    this.projectsFacade.tcProjects$.pipe(takeUntilDestroyed()).subscribe((tcProjects) => {
      this.tcProjects.set(tcProjects ?? []);
    });
    this.projectsFacade.loading$.pipe(takeUntilDestroyed()).subscribe((isLoading) => {
      this.tcLoading.set(isLoading);
      this.updateTrimbleConnectLoadingState(isLoading);
    });
    this.projectsFacade.getTCProjects('projects.get-tc-projects');

    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      this.valueChange.emit(this.mapFormValueToProject(value));
      this.emitValidityChange();
    });

    // Side effects on mode changes � keep validators in sync when using formControlName.
    this.form.controls.trimbleConnectMode.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((mode) => this.syncTrimbleConnectLinkingState(mode));

    effect(() => {
      const draft = this.project();
      const baseProject = this.initialProject();
      const linkedProjectId = draft.trimbleConnect?.projectId ?? null;
      const baseLinkedProjectId = baseProject?.trimbleConnect?.projectId ?? null;
      const hasLinkedProject = Boolean(linkedProjectId);
      const isEditMode = this.editMode();
      const shouldUseDefaultMode = !hasLinkedProject && this.form.controls.trimbleConnectMode.pristine;
      const trimbleConnectMode =
        isEditMode || hasLinkedProject || shouldUseDefaultMode ? 'link' : this.form.controls.trimbleConnectMode.value;
      const storedTrimbleConnect = this.initialLinkedTrimbleConnect();

      if (!storedTrimbleConnect?.projectId && (baseLinkedProjectId || linkedProjectId)) {
        this.initialLinkedTrimbleConnect.set({
          projectId: baseLinkedProjectId ?? linkedProjectId,
          //name: baseProject?.trimbleConnect?.name ?? draft.trimbleConnect?.name ?? null,
          name: null, //--- TC project name is not stored in project details
          region: baseProject?.trimbleConnect?.region ?? draft.trimbleConnect?.region ?? null,
        });
      }
      this.form.patchValue(
        {
          trimbleConnectMode,
          trimbleConnectLinkedProjectId: linkedProjectId,
        },
        { emitEvent: false }
      );
      this.syncTrimbleConnectLinkingState(this.form.controls.trimbleConnectMode.value, false);
      this.form.updateValueAndValidity({ emitEvent: false });
      this.emitValidityChange();

      if (isEditMode && !this.wasEditMode()) {
        this.editConfirmed.set(false);
        this.editConfirmationOpen.set(false);
      }
      this.wasEditMode.set(isEditMode);
    });
  }

  buildSelectOptions(placeholderLabel: string) {
    const draft = this.project();
    const linkedProjectId = draft.trimbleConnect?.projectId ?? null;
    return this.buildOptions(
      placeholderLabel,
      this.tcProjects(),
      linkedProjectId,
      this.initialLinkedTrimbleConnect()?.projectId ?? null
    );
  }

  private buildOptions(
    placeholderLabel: string,
    projects: Array<{ id?: string | null; name?: string | null }>,
    linkedProjectId: string | null,
    initialLinkedTrimbleConnectId: string | null
  ) {
    const resolvedProjects = [...projects];

    const ensureProject = (projectId: string | null) => {
      if (projectId && !resolvedProjects.some((project) => project.id === projectId)) {
        resolvedProjects.unshift({ id: projectId, name: projectId });
      }
    };

    ensureProject(initialLinkedTrimbleConnectId);
    ensureProject(linkedProjectId);

    return [
      { label: placeholderLabel, value: '' },
      ...resolvedProjects
        .filter(
          (project): project is { id: string; name?: string | null } =>
            typeof project.id === 'string' && project.id.length > 0
        )
        .map((project) => ({ label: project.name ?? project.id, value: project.id })),
    ];
  }

  private buildTrimbleConnectPayload(projectId: string | null): Project['trimbleConnect'] | null {
    if (!projectId) {
      return null;
    }

    let selectedProject = this.tcProjects().find((project) => project.id === projectId);

    //--- if not in list then projectId must be from initial linked TC project
    //--- (the one added separately from project details without name)
    if (!selectedProject && projectId === this.initialLinkedTrimbleConnect()?.projectId) {
      selectedProject = {
        id: this.initialLinkedTrimbleConnect()?.projectId ?? null,
        region: this.initialLinkedTrimbleConnect()?.region ?? null,
      };
    }

    //--- unexpected case when selected project is not found in TC projects list
    //--- and also doesn't match initial linked project
    if (!selectedProject || !selectedProject.id || !selectedProject.region) {
      return null;
    }

    return {
      projectId: selectedProject.id,
      region: selectedProject.region,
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
    this.updateTrimbleConnectLoadingState(this.tcLoading(), emitEvent);
  }

  private updateTrimbleConnectLoadingState(isLoading: boolean, emitEvent = false): void {
    const linkedProjectControl = this.form.controls.trimbleConnectLinkedProjectId;
    if (isLoading) {
      linkedProjectControl.disable({ emitEvent });
    } else {
      linkedProjectControl.enable({ emitEvent });
    }
    linkedProjectControl.updateValueAndValidity({ emitEvent });
    this.emitValidityChange();
  }

  private mapFormValueToProject(value: IntegrationsFormGroup['value']): Partial<Project> {
    const isLinkMode = value.trimbleConnectMode === 'link';
    const linkedProjectId = isLinkMode ? value.trimbleConnectLinkedProjectId || null : null;
    const trimbleConnect = isLinkMode && linkedProjectId ? this.buildTrimbleConnectPayload(linkedProjectId) : null;

    return {
      trimbleConnect,
    };
  }

  userConfirmEdit(): void {
    this.editConfirmed.set(true);
    this.editConfirmationOpen.set(false);
  }

  markAllAsTouched(): void {
    this.form.markAllAsTouched();
    this.emitValidityChange();
  }

  private emitValidityChange(): void {
    this.validityChange.emit(this.form.valid && !this.tcLoading());
  }

  getFeedback(controlName: IntegrationsControlName, t: (key: string) => string): IInputFeedbackProp | undefined {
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
  toggleConfirmForm(): void {
    //--- show/hide form to confirm edit action, this is to prevent accidental changes to TC project when user is in edit mode.
    this.editConfirmationOpen.update((current) => !current);
  }
}
