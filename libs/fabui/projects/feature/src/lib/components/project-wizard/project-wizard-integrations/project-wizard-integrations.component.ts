import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, input, InputSignal, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectsFacade as FabuiProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project, TCProject } from '@hcworkspace/fabui/projects/model';
//import { ProjectsFacade as TcProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
//import { Project as TcProject } from '@hcworkspace/shared/platform/projects/model';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { FabuiModusWcCheckbox, FabuiModusWcRadio, FabuiModusWcSelect, FabuiModusWcLabel } from '@hcworkspace/fabui/shared/common/ui';
import { featureScopeFactory } from '../../../transloco.scope';
import { ModusWcButton, ModusWcAlert } from "@trimble-oss/moduswebcomponents-angular";

type TrimbleConnectMode = 'create' | 'link';
type IntegrationsFormGroup = FormGroup<{
  trimbleConnectMode: FormControl<TrimbleConnectMode>;
  autoSyncAccess: FormControl<boolean>;
  trimbleConnectLinkedProjectId: FormControl<string | null>;
}>;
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
    FabuiModusWcLabel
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
  readonly initialLinkedProjectId = signal<string | null>(null);
  readonly editMode = computed(() => (this.project().id ? true : false));

  readonly editConfirmed = signal(false);
  readonly editConfirmationOpen = signal(false);
  readonly wasEditMode = signal(false);
  
  readonly trimbleConnectModes: ReadonlyArray<TrimbleConnectMode> = ['create', 'link'];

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
    this.projectsFacade.getTCProjects('projects.get-tc-projects');

    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      this.valueChange.emit(this.mapFormValueToProject(value));
      this.validityChange.emit(this.form.valid);
    });

    // Side effects on mode changes — keep validators in sync when using formControlName.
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
      const trimbleConnectMode = isEditMode || hasLinkedProject || shouldUseDefaultMode
        ? 'link'
        : this.form.controls.trimbleConnectMode.value;
      const storedLinkedProjectId = this.initialLinkedProjectId();

      if (!storedLinkedProjectId && (baseLinkedProjectId || linkedProjectId)) {
        this.initialLinkedProjectId.set(baseLinkedProjectId ?? linkedProjectId);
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
      this.validityChange.emit(this.form.valid);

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
      this.initialLinkedProjectId()
    );
  }

  private buildOptions(
    placeholderLabel: string,
    projects: Array<{ id?: string | null; name?: string | null }>,
    linkedProjectId: string | null,
    initialLinkedProjectId: string | null
  ) {
    const resolvedProjects = [...projects];

    const ensureProject = (projectId: string | null) => {
      if (projectId && !resolvedProjects.some((project) => project.id === projectId)) {
        resolvedProjects.unshift({ id: projectId, name: projectId });
      }
    };

    ensureProject(initialLinkedProjectId);
    ensureProject(linkedProjectId);

    return [
      { label: placeholderLabel, value: '' },
      ...resolvedProjects
        .filter((project): project is { id: string; name?: string | null } => typeof project.id === 'string' && project.id.length > 0)
        .map((project) => ({ label: project.name ?? project.id, value: project.id })),
    ];
  }

  private buildTrimbleConnectPayload(projectId: string | null): Project['trimbleConnect'] | null {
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

  private mapFormValueToProject(value: IntegrationsFormGroup['value']): Partial<Project> {
    const isLinkMode = value.trimbleConnectMode === 'link';
    const linkedProjectId = isLinkMode ? (value.trimbleConnectLinkedProjectId || null) : null;
    const trimbleConnect = isLinkMode && linkedProjectId ? this.buildTrimbleConnectPayload(linkedProjectId) : null;

    return {
      trimbleConnect,
    };
  }

  userConfirmEdit(): void {
    this.editConfirmed.set(true);
    this.editConfirmationOpen.set(false);
  }
  toggleConfirmForm(): void {
    //--- show/hide form to confirm edit action, this is to prevent accidental changes to TC project when user is in edit mode.
    this.editConfirmationOpen.update((current) => !current);
  }
}
