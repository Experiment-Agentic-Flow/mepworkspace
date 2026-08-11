import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ICreateWorkPackageRequest,
  IUpdateWorkPackageRequest,
  IWorkPackage,
  WorkPackageStatus,
} from '@hcworkspace/fabui/work-packages/models';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { ModusWcAccordion, ModusWcCollapse, ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';
import { featureScopeFactory } from '../../../transloco.scope';
import { DatesFormValue, WpFormDatesComponent } from './form-dates/form-dates.component';
import { DetailsFormValue, WpFormDetailsComponent } from './form-details/form-details.component';
import { ProjectFormValue, WpFormProjectComponent } from './form-project/form-project.component';
import { WpFormTagsComponent } from './form-tags/form-tags.component';

type WPEditorFormGroupId = 'details' | 'dates' | 'tags';

interface WPEditorDraft {
  projectId?: string | null;
  prefix?: string | null;
  number?: number | null;
  description?: string | null;
  status?: string | null;
  workshopId?: string | null;
  dueDate?: string | null;
  vdcDueDate?: string | null;
  fabricationStartDate?: string | null;
  tags?: string[];
}

@Component({
  selector: 'fabui-work-package-editor',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    ModusWcAccordion,
    ModusWcCollapse,
    ModusWcButton,
    WpFormProjectComponent,
    WpFormDetailsComponent,
    WpFormDatesComponent,
    WpFormTagsComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './work-package-editor.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./work-package-editor.component.scss'],
})
export class WorkPackageEditorComponent {
  readonly editorStyle = input.required<'accordion'>();

  /** Provide for edit mode; omit for creation mode. */
  readonly workPackage = input<IWorkPackage | null>(null);

  /** Pre-selected project ID for creation mode (e.g. opened from a project page). */
  readonly projectId = input<string | null>(null);
  /** Pre-selected project name for creation mode (displayed in the autocomplete). */
  readonly projectName = input<string | null>(null);
  /** When true, the project field is readonly (value stays in the form and is submitted) because the editor is scoped to a fixed project. */
  readonly projectLocked = input<boolean>(false);

  /** Emitted after a successful create or update with the returned work package. */
  readonly saved = output<IWorkPackage>();
  /** Emitted when the API call fails. */
  readonly saveFailed = output<void>();
  /** Emitted when the user clicks Cancel. */
  readonly cancel = output<void>();
  /** Emitted when the active accordion group changes. */
  readonly formGroupChange = output<WPEditorFormGroupId>();
  /** Emitted when the dirty state changes (true = unsaved changes exist). */
  readonly dirtyChange = output<boolean>();

  readonly isCreating = computed(() => !this.workPackage());
  readonly activeFormGroup = signal<WPEditorFormGroupId>('details');
  readonly statusIsReady = computed(() => this.draft().status?.toLowerCase() === 'ready');

  readonly formGroups: { id: WPEditorFormGroupId; label: string; icon: string }[] = [
    { id: 'details', label: 'Details', icon: 'package' },
    { id: 'dates', label: 'Dates', icon: 'calendar' },
    { id: 'tags', label: 'Tags', icon: 'tag' },
  ];

  readonly selectedProjectId = signal<string | null>(null);
  readonly fetchingDefaults = signal(false);
  readonly isDirty = signal(false);

  private readonly draft = signal<WPEditorDraft>({});

  private readonly groupValidity = signal<Record<WPEditorFormGroupId, boolean>>({
    details: false,
    dates: true,
    tags: true,
  });

  private readonly projectValid = signal<boolean>(false);

  private readonly facade = inject(WorkPackagesFacade);

  readonly loading = signal(false);

  readonly canSave = computed(() => {
    if (this.loading()) return false;
    const validity = this.groupValidity();
    const allGroupsValid = validity.details && validity.dates && validity.tags;
    return this.isCreating() ? allGroupsValid && this.projectValid() : allGroupsValid;
  });

  markDirty(): void {
    if (!this.isDirty()) {
      this.isDirty.set(true);
      this.dirtyChange.emit(true);
    }
  }

  // ── Event handlers from child forms ────────────────────────────────────────

  constructor() {
    // Initialize selectedProjectId from the pre-selected projectId input
    effect(() => {
      const id = this.projectId();
      if (id) this.selectedProjectId.set(id);
    });

    effect(() => {
      const wp = this.workPackage();
      if (wp) {
        this.draft.set({
          description: wp.description ?? null,
          status: wp.status ?? null,
          workshopId: wp.workshop?.id ?? null,
          dueDate: wp.dueDate ?? null,
          vdcDueDate: wp.vdcDueDate ?? null,
          fabricationStartDate: wp.fabricationStartDate ?? null,
          tags: wp.tags ?? [],
        });
      } else {
        this.draft.set({});
      }
      if (untracked(() => this.isDirty())) {
        this.isDirty.set(false);
        this.dirtyChange.emit(false);
      }
    });

    this.facade.createWorkPackageSuccess$.pipe(takeUntilDestroyed()).subscribe(({ workPackage }) => {
      this.loading.set(false);
      this.saved.emit(workPackage);
    });

    this.facade.createWorkPackageFailure$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.loading.set(false);
      this.saveFailed.emit();
    });

    this.facade.updateWorkPackageSuccess$.pipe(takeUntilDestroyed()).subscribe(({ workPackage }) => {
      this.loading.set(false);
      this.saved.emit(workPackage);
    });

    this.facade.updateWorkPackageFailure$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.loading.set(false);
      this.saveFailed.emit();
    });
  }

  onFetchingDefaultsChange(fetching: boolean): void {
    this.fetchingDefaults.set(fetching);
  }

  onProjectChange(value: ProjectFormValue): void {
    this.draft.update((d) => ({ ...d, projectId: value.projectId }));
    this.selectedProjectId.set(value.projectId ?? null);
  }

  onProjectValidityChange(isValid: boolean): void {
    this.projectValid.set(isValid);
  }

  onDetailsChange(value: Partial<DetailsFormValue>): void {
    this.draft.update((d) => ({ ...d, ...value }));
  }

  onDetailsValidityChange(isValid: boolean): void {
    this.groupValidity.update((v) => ({ ...v, details: isValid }));
  }

  onDatesChange(value: DatesFormValue): void {
    this.draft.update((d) => ({ ...d, ...value }));
  }

  onDatesValidityChange(isValid: boolean): void {
    this.groupValidity.update((v) => ({ ...v, dates: isValid }));
  }

  onTagsChange(value: { tags: string[] }): void {
    this.draft.update((d) => ({ ...d, tags: value.tags }));
  }

  onTagsValidityChange(isValid: boolean): void {
    this.groupValidity.update((v) => ({ ...v, tags: isValid }));
  }

  // ── Actions ────────────────────────────────────────────────────────────────

  onSave(): void {
    if (!this.canSave()) return;
    this.loading.set(true);
    const d = this.draft();
    if (this.isCreating()) {
      const request: ICreateWorkPackageRequest = {
        projectId: d.projectId!,
        prefix: d.prefix!,
        number: d.number ?? undefined,
        description: d.description ?? undefined,
        status: d.status ?? WorkPackageStatus.draft,
        workshopId: d.workshopId ?? undefined,
        dueDate: d.dueDate ?? undefined,
        vdcDueDate: d.vdcDueDate ?? undefined,
        fabricationStartDate: d.fabricationStartDate ?? undefined,
        tags: d.tags ?? [],
      };
      this.facade.createWorkPackage(request);
    } else {
      const request: IUpdateWorkPackageRequest = {
        description: d.description ?? undefined,
        status: d.status ?? undefined,
        workshopId: d.workshopId ?? undefined,
        dueDate: d.dueDate ?? undefined,
        vdcDueDate: d.vdcDueDate ?? undefined,
        fabricationStartDate: d.fabricationStartDate ?? undefined,
        tags: d.tags ?? undefined,
      };
      this.facade.updateWorkPackage(this.workPackage()!.id, request);
    }
  }

  onCancel(): void {
    this.cancel.emit();
  }

  expandCollapseChange(groupId: WPEditorFormGroupId, event: CustomEvent<{ expanded: boolean }>): void {
    if (event.detail.expanded) {
      this.activeFormGroup.set(groupId);
      this.formGroupChange.emit(groupId);
    }
  }
}
