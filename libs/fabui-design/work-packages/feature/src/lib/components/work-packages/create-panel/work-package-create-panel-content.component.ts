import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
  computed,
  OnInit,
  afterNextRender,
  inject,
  DestroyRef,
  ElementRef,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcTextareaComponent,
  ModusWcIconComponent,
  ModusWcCollapseComponent,
  ModusWcBadgeComponent,
  ModusWcChipComponent,
  ModusWcInputLabelComponent,
  ModusWcSelectComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  WorkPackage,
  WorkPackageStatus,
  AVAILABLE_TAGS,
  STATUS_CONFIG,
  WorkPackagesService,
  Workshop,
  Project,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { ProjectsFacade, ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import {
  extractModusValue,
  extractModusExpandedState,
  FeatureVisibilityService,
} from '@hcworkspace/fabui-design/shared/util';
import { FSObject } from 'trimble-connect-sdk';
import { Store } from '@ngrx/store';
import { MODEL_WP_SEED } from '@hcworkspace/fabui-design/shared/data-access';

export interface CreateWorkPackageFormData {
  projectId: string;
  name: string;
  status: WorkPackageStatus;
  dueDate?: string;
  vdcDueDate: string;
  fabricationStartDate: string;
  description: string;
  tags: string[];
  workshopSlug?: string;
  selectedModelId?: string;
}

export interface CreatedFor3DEvent {
  formData: CreateWorkPackageFormData;
  trimbleConnectProjectId: string;
  modelId: string;
  modelName: string;
}

@Component({
  selector: 'fabui-wp-create-panel-content',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcTextareaComponent,
    ModusWcIconComponent,
    ModusWcCollapseComponent,
    ModusWcBadgeComponent,
    ModusWcChipComponent,
    ModusWcInputLabelComponent,
    ModusWcSelectComponent,
  ],
  templateUrl: './work-package-create-panel-content.component.html',
  styleUrl: './work-package-create-panel-content.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageCreatePanelContentComponent implements OnInit {
  private projectsFacade = inject(ProjectsFacade);
  private store = inject(Store);
  private destroyRef = inject(DestroyRef);
  private wpService = inject(WorkPackagesService);
  private elRef = inject(ElementRef);
  private featureVisibility = inject(FeatureVisibilityService);

  /** Pre-set Corsa project ID (hides the project selector when embedded in project details) */
  readonly projectId = input<string | undefined>();

  /** Pre-select project on the master list when a single project filter is active */
  readonly defaultProjectId = input<string | undefined>();

  /** Optional Trimble Connect project ID for the 3D flow when projectId is an internal ID */
  readonly trimbleConnectProjectId = input<string | undefined>();

  /** 'create' for new WP, 'edit' to pre-populate with existing data */
  readonly mode = input<'create' | 'edit'>('create');

  /** Existing work package to edit (required when mode is 'edit') */
  readonly workPackage = input<WorkPackage | null>(null);

  readonly created = output<CreateWorkPackageFormData>();
  readonly createdFor3D = output<CreatedFor3DEvent>();
  readonly updated = output<{ id: string; data: CreateWorkPackageFormData }>();
  readonly cancelled = output<void>();

  readonly isEditMode = computed(() => this.mode() === 'edit');

  // Two-step view: form -> modelSelect
  readonly viewStep = signal<'form' | 'modelSelect'>('form');

  // TC projects loaded from Trimble Connect (3D model file picker only)
  readonly tcProjects = signal<ProjectResponse[]>([]);
  readonly loadingTcProjects = signal(false);

  /** Open Corsa projects for the master-list project picker */
  readonly corsaProjects = computed(() => this.wpService.projects());

  // Project selector
  readonly selectedProjectId = signal('');
  readonly projectSearchTerm = signal('');
  readonly showProjectDropdown = signal(false);
  readonly projectOptions = computed(() => [
    { label: 'Select a project', value: '', disabled: true },
    ...this.corsaProjects().map((p) => ({ label: p.name, value: p.id })),
  ]);
  readonly filteredProjects = computed(() => {
    const term = this.projectSearchTerm().toLowerCase();

    return this.corsaProjects().filter((p) => {
      if (!this.isOpenCorsaProject(p)) return false;
      if (!term) return true;
      return p.name.toLowerCase().includes(term);
    });
  });
  readonly selectedProjectName = computed(() => {
    const pid = this.selectedProjectId();
    if (!pid) return '';
    return this.corsaProjects().find((p) => p.id === pid)?.name ?? '';
  });
  readonly showProjectSelector = computed(() => !this.projectId() && !this.isEditMode());

  // Prefix + Number
  readonly prefix = signal('');
  readonly numberSuffix = signal('001');
  readonly name = computed(() => {
    const p = this.prefix().trim();
    const n = this.numberSuffix().trim();
    if (!p) return '';
    return `${p}-${n}`;
  });

  // Details
  readonly dueDate = signal('');
  readonly status = signal<WorkPackageStatus>('Draft');
  readonly description = signal('');

  // Additional dates
  readonly vdcDueDate = signal('');
  readonly fabricationStartDate = signal('');

  // Tags
  readonly tags = signal<string[]>([]);
  readonly tagInput = signal('');
  readonly showTagDropdown = signal(false);

  // Model selector (used in model-select step)
  readonly selectedModelId = signal('');
  readonly tcFiles = signal<FSObject[]>([]);
  readonly loadingTcFiles = signal(false);

  readonly activeProject = computed(() => {
    const tcProjects = this.tcProjects();
    const tcPid = this.resolveTrimbleConnectProjectId();
    if (!tcPid) return null;
    return tcProjects.find((p) => p.id === tcPid) ?? null;
  });

  readonly hasTcLink = computed(() => {
    if (this.trimbleConnectProjectId() && !this.loadingTcProjects()) {
      return !!this.activeProject();
    }
    if (this.trimbleConnectProjectId()) return true;
    return !!this.resolveTrimbleConnectProjectId();
  });
  readonly showCreateWith3d = this.featureVisibility.isVisible('viewer3d');

  private readonly MODEL_EXTENSIONS = ['ifc', 'trb', 'rvt', 'nwd', 'nwc', 'dwg', 'skp'];

  readonly availableModels = computed(() => {
    return this.tcFiles().filter((f) => {
      if (f.tp?.toLowerCase() !== 'file') return false;
      const ext = (f.nm || '').split('.').pop()?.toLowerCase() || '';
      return this.MODEL_EXTENSIONS.includes(ext);
    });
  });

  readonly registryMatchedTcFiles = computed((): FSObject[] => {
    const fromTc = this.availableModels();
    const proj = this.activeProject();
    if (!proj?.id) return [];
    const seeds = MODEL_WP_SEED.filter((s) => s.trimbleConnectProjectId === proj.id);
    const out: FSObject[] = [];
    for (const seed of seeds) {
      const hit = fromTc.find((f) => (f.nm || '').toLowerCase() === seed.modelFileName.toLowerCase());
      if (hit) out.push(hit);
    }
    return out;
  });

  readonly mergedModelPickList = computed(() => {
    const byId = new Map<string, FSObject>();
    for (const f of this.registryMatchedTcFiles()) {
      if (f.id) byId.set(f.id, f);
    }
    for (const f of this.availableModels()) {
      if (f.id) byId.set(f.id, f);
    }
    return Array.from(byId.values());
  });

  readonly modelOptions = computed(() => [
    { label: 'Select a model', value: '', disabled: true },
    ...this.mergedModelPickList().map((f) => ({
      label: `${f.nm || 'Unknown'} (${this.formatFileSize(f.sz)})`,
      value: f.id,
    })),
  ]);

  readonly selectedModel = computed(() => this.mergedModelPickList().find((f) => f.id === this.selectedModelId()));

  readonly activeSection = signal<'details' | 'dates' | 'tags' | null>('details');
  readonly detailsExpanded = computed(() => this.activeSection() === 'details');
  readonly datesExpanded = computed(() => this.activeSection() === 'dates');
  readonly tagsExpanded = computed(() => this.activeSection() === 'tags');

  readonly statusOptions = [
    { label: 'Draft', value: 'Draft' },
    { label: 'Ready for Fab', value: 'Ready for Fab' },
    { label: 'Released to Shop', value: 'Released to Shop' },
    { label: 'In Progress', value: 'In Progress' },
    { label: 'Completed', value: 'Completed' },
  ];

  readonly availableTags = AVAILABLE_TAGS;

  readonly filteredTagSuggestions = computed(() => {
    const q = this.tagInput().toLowerCase().trim();
    if (!q) return [];
    return this.availableTags.filter((tag) => tag.toLowerCase().includes(q) && !this.tags().includes(tag)).slice(0, 10);
  });

  readonly tagExistsInAvailable = computed(() => {
    const q = this.tagInput().trim().toLowerCase();
    if (!q) return false;
    return this.availableTags.some((tag) => tag.toLowerCase() === q);
  });

  readonly tagAlreadyAdded = computed(() => {
    const q = this.tagInput().trim().toLowerCase();
    if (!q) return false;
    return this.tags().some((tag) => tag.toLowerCase() === q);
  });

  readonly statusBadgeColor = computed(() => STATUS_CONFIG[this.status()]?.color ?? 'secondary');

  readonly workshops = signal<Workshop[]>([]);
  readonly workshopSlug = signal('');
  readonly workshopOptions = computed(() => [
    { label: 'None', value: '' },
    ...this.workshops().map((w) => ({ label: w.name, value: w.slug })),
  ]);

  readonly readyValidationErrors = computed(() => {
    if (this.status() !== 'Ready for Fab') return [];
    const errors: string[] = [];
    if (!this.dueDate()) errors.push('Due Date is required for Ready status');
    if (!this.workshopSlug()) errors.push('Shop is required for Ready status');
    return errors;
  });

  readonly isValid = computed(() => {
    const hasProject = this.projectId() || this.selectedProjectId();
    const baseValid = !!hasProject && this.prefix().trim().length > 0 && this.numberSuffix().trim().length > 0;
    return baseValid && this.readyValidationErrors().length === 0;
  });

  ngOnInit(): void {
    const presetProjectId = this.projectId() || this.defaultProjectId();
    if (presetProjectId) {
      this.selectedProjectId.set(presetProjectId);
    }

    if (this.isEditMode() && this.workPackage()) {
      this.initFromWorkPackage(this.workPackage()!);
    } else {
      const pid = this.projectId() || this.selectedProjectId();
      if (pid) {
        this.prefix.set(this.wpService.getLastPrefixForProject(pid));
      }
      const { next, padding } = this.wpService.getNextPackageNumber(this.prefix(), pid || undefined);
      this.numberSuffix.set(String(next).padStart(padding, '0'));
    }

    this.loadingTcProjects.set(true);
    this.projectsFacade.allUserProjects$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((projects) => {
      this.tcProjects.set(projects || []);
      this.loadingTcProjects.set(false);
    });
    this.projectsFacade.loadCustomerProjects();

    this.projectsFacade.filesAndFolders$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((files) => {
      this.tcFiles.set(files || []);
      this.loadingTcFiles.set(false);
    });

    this.wpService
      .getWorkshops()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((workshops) => {
        this.workshops.set(workshops);
        if (workshops.length === 1) {
          this.workshopSlug.set(workshops[0].slug);
        }
      });

    setTimeout(() => this.initialFormSnapshot.set(this.captureFormSnapshot()), 0);
  }

  constructor() {
    afterNextRender(() => {
      this.preventHorizontalScrollOnPanelBody();
    });
  }

  /** Collapse grids can introduce horizontal scroll on focus; clamp scrollLeft inside the scrollable body. */
  private preventHorizontalScrollOnPanelBody(): void {
    const root = this.elRef.nativeElement as HTMLElement;
    const panel = root.querySelector('.panel-body') as HTMLElement;
    if (!panel) return;

    panel.addEventListener(
      'scroll',
      (e) => {
        const target = e.target as HTMLElement;
        if (target.scrollLeft !== 0) {
          target.scrollLeft = 0;
        }
      },
      { capture: true }
    );
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.viewStep() === 'modelSelect') {
      this.viewStep.set('form');
    } else {
      this.onCancel();
    }
  }

  onProjectSearchInput(event: CustomEvent<string> | Event): void {
    this.projectSearchTerm.set(extractModusValue(event));
    this.showProjectDropdown.set(true);
  }

  onProjectSearchFocus(): void {
    this.projectSearchTerm.set('');
    this.showProjectDropdown.set(true);
  }

  onProjectSearchBlur(): void {
    setTimeout(() => this.showProjectDropdown.set(false), 200);
  }

  selectProject(projectId: string): void {
    this.selectedProjectId.set(projectId);
    this.projectSearchTerm.set('');
    this.showProjectDropdown.set(false);
    this.activeSection.set('details');
    if (!this.isEditMode()) {
      const lastPrefix = this.wpService.getLastPrefixForProject(projectId);
      this.prefix.set(lastPrefix);
      const { next, padding } = this.wpService.getNextPackageNumber(lastPrefix, projectId);
      this.numberSuffix.set(String(next).padStart(padding, '0'));
    }
  }

  onProjectChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    if (value) {
      this.selectedProjectId.set(value);
      this.activeSection.set('details');
      if (!this.isEditMode()) {
        const lastPrefix = this.wpService.getLastPrefixForProject(value);
        this.prefix.set(lastPrefix);
        const { next, padding } = this.wpService.getNextPackageNumber(lastPrefix, value);
        this.numberSuffix.set(String(next).padStart(padding, '0'));
      }
    }
  }

  onPrefixInputChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.prefix.set(value);
    if (value.trim()) {
      const pid = this.projectId() || this.selectedProjectId() || undefined;
      const { next, padding } = this.wpService.getNextPackageNumber(value.trim(), pid);
      this.numberSuffix.set(String(next).padStart(padding, '0'));
    }
  }

  onNumberChange(event: CustomEvent<string> | Event): void {
    this.numberSuffix.set(extractModusValue(event));
  }

  onDateInputChange(event: CustomEvent<string> | Event): void {
    this.dueDate.set(extractModusValue(event));
  }

  onStatusChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event) as WorkPackageStatus;
    if (value) {
      this.status.set(value);
    }
  }

  onWorkshopChange(event: CustomEvent<string> | Event): void {
    this.workshopSlug.set(extractModusValue(event));
  }

  onDescriptionChange(event: CustomEvent<string> | Event): void {
    this.description.set(extractModusValue(event));
  }

  onVdcDueDateChange(event: CustomEvent<string> | Event): void {
    this.vdcDueDate.set(extractModusValue(event));
  }

  onFabricationStartDateChange(event: CustomEvent<string> | Event): void {
    this.fabricationStartDate.set(extractModusValue(event));
  }

  onSectionToggle(section: 'details' | 'dates' | 'tags', event: CustomEvent<boolean | { expanded: boolean }>): void {
    const expanded = extractModusExpandedState(event);
    if (expanded) {
      this.activeSection.set(section);
    } else if (this.activeSection() === section) {
      this.activeSection.set(null);
    }
  }

  onTagInputChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.tagInput.set(value);
    this.showTagDropdown.set(value.trim().length > 0);
  }

  onTagInputFocus(): void {
    if (this.tagInput().trim().length > 0) {
      this.showTagDropdown.set(true);
    }
  }

  onTagInputEnter(event: KeyboardEvent): void {
    event.preventDefault();
    this.addTag();
  }

  onTagInputBlur(): void {
    setTimeout(() => this.showTagDropdown.set(false), 200);
  }

  readonly MAX_TAGS = 5;
  readonly MAX_TAG_LENGTH = 20;
  readonly tagLimitReached = computed(() => this.tags().length >= this.MAX_TAGS);

  addTag(): void {
    if (this.tagLimitReached()) return;
    const value = this.tagInput().trim().substring(0, this.MAX_TAG_LENGTH);
    if (value && !this.tags().includes(value)) {
      this.tags.set([...this.tags(), value]);
      this.tagInput.set('');
      this.showTagDropdown.set(false);
    }
  }

  removeTag(tag: string): void {
    this.tags.set(this.tags().filter((t) => t !== tag));
  }

  selectTagSuggestion(tag: string): void {
    if (this.tagLimitReached()) return;
    if (!this.tags().includes(tag)) {
      this.tags.set([...this.tags(), tag]);
      this.tagInput.set('');
      this.showTagDropdown.set(false);
    }
  }

  onModelChange(event: CustomEvent<string> | Event): void {
    this.selectedModelId.set(extractModusValue(event));
  }

  onCreateAdd3DClick(): void {
    if (!this.showCreateWith3d()) return;
    this.selectedModelId.set('');
    this.loadTcProjectFiles();
    this.viewStep.set('modelSelect');
  }

  private resolveTrimbleConnectProjectId(): string | undefined {
    const explicitTcId = this.trimbleConnectProjectId();
    if (explicitTcId) return explicitTcId;

    const corsaId = this.projectId() || this.selectedProjectId();
    if (!corsaId) return undefined;

    return this.corsaProjects().find((p) => p.id === corsaId)?.trimbleConnectProjectId;
  }

  private isOpenCorsaProject(project: Project): boolean {
    const status = project.status?.toLowerCase();
    if (!status) return true;
    return status !== 'completed' && status !== 'on-hold' && status !== 'on hold';
  }

  private loadTcProjectFiles(): void {
    const project = this.activeProject();
    if (!project) return;

    this.loadingTcFiles.set(true);
    this.store.dispatch(ProjectsActions.selectProject(project.id));

    setTimeout(() => {
      this.projectsFacade.getFilesAndFolders();
    }, 100);
  }

  private formatFileSize(bytes?: number): string {
    if (!bytes) return 'Unknown size';
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.round(kb)} KB`;
    const mb = kb / 1024;
    if (mb < 1024) return `${mb.toFixed(1)} MB`;
    const gb = mb / 1024;
    return `${gb.toFixed(2)} GB`;
  }

  onBackToForm(): void {
    this.viewStep.set('form');
  }

  private buildFormData(): CreateWorkPackageFormData {
    const slug = this.workshopSlug();
    return {
      projectId: this.projectId() || this.selectedProjectId(),
      name: this.name().trim(),
      status: this.status(),
      dueDate: this.dueDate() || undefined,
      vdcDueDate: this.vdcDueDate(),
      fabricationStartDate: this.fabricationStartDate(),
      description: this.description().trim(),
      tags: [...this.tags()],
      workshopSlug: slug || undefined,
    };
  }

  onCreate(): void {
    if (!this.isValid()) return;

    if (this.isEditMode()) {
      const wp = this.workPackage();
      if (!wp) return;
      this.updated.emit({ id: wp.id, data: this.buildFormData() });
      return;
    }

    this.created.emit(this.buildFormData());
  }

  onCreateIn3DViewer(): void {
    if (!this.showCreateWith3d() || !this.isValid() || !this.selectedModelId()) return;

    const model = this.selectedModel();
    const project = this.activeProject();
    if (!model || !project) return;

    const formData = this.buildFormData();
    formData.selectedModelId = model.id;

    this.createdFor3D.emit({
      formData,
      trimbleConnectProjectId: project.id,
      modelId: model.id,
      modelName: model.nm || 'Unknown',
    });
  }

  private initFromWorkPackage(wp: WorkPackage): void {
    const dashIdx = wp.name.lastIndexOf('-');
    if (dashIdx > 0) {
      this.prefix.set(wp.name.substring(0, dashIdx));
      this.numberSuffix.set(wp.name.substring(dashIdx + 1));
    } else {
      this.prefix.set(wp.name);
      this.numberSuffix.set('');
    }

    this.selectedProjectId.set(wp.projectId);
    this.status.set(wp.status);
    this.description.set(wp.description || '');
    this.tags.set([...(wp.tags || [])]);

    if (wp.dueDate) {
      this.dueDate.set(new Date(wp.dueDate).toISOString().split('T')[0]);
    }
    if (wp.vdcDueDate) {
      this.vdcDueDate.set(new Date(wp.vdcDueDate).toISOString().split('T')[0]);
    }
    if (wp.fabricationStartDate) {
      this.fabricationStartDate.set(new Date(wp.fabricationStartDate).toISOString().split('T')[0]);
    }

    const primaryWorkshop = wp.workshopAssignments?.[0]?.workshopSlug;
    if (primaryWorkshop) {
      this.workshopSlug.set(primaryWorkshop);
    }
  }

  private readonly initialFormSnapshot = signal<string>('');

  private captureFormSnapshot(): string {
    return JSON.stringify({
      prefix: this.prefix(),
      number: this.numberSuffix(),
      project: this.selectedProjectId(),
      status: this.status(),
      dueDate: this.dueDate(),
      vdcDueDate: this.vdcDueDate(),
      fabricationStartDate: this.fabricationStartDate(),
      description: this.description(),
      tags: this.tags(),
      workshopSlug: this.workshopSlug(),
    });
  }

  readonly isDirty = computed(() => {
    const snap = this.initialFormSnapshot();
    if (!snap) return false;
    return snap !== this.captureFormSnapshot();
  });

  onCancel(): void {
    if (this.isDirty() && !window.confirm('You have unsaved changes. Are you sure you want to cancel?')) {
      return;
    }
    this.cancelled.emit();
  }
}
