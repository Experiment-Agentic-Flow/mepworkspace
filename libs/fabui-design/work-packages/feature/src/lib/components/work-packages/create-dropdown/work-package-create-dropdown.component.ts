import {
  Component,
  input,
  output,
  signal,
  computed,
  OnInit,
  inject,
  DestroyRef,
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
  WorkPackageStatus,
  AVAILABLE_TAGS,
  STATUS_CONFIG,
  WorkPackagesService,
  Workshop,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { ProjectsFacade, ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { FSObject } from 'trimble-connect-sdk';
import { Store } from '@ngrx/store';

export interface CreateWorkPackageFormData {
  projectId: string;
  name: string;
  status: WorkPackageStatus;
  dueDate?: string;
  startDate: string;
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
  selector: 'fabui-wp-create-dropdown',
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
  templateUrl: './work-package-create-dropdown.component.html',
  styleUrl: './work-package-create-dropdown.component.scss',
})
export class WorkPackageCreateDropdownComponent implements OnInit {
  private projectsFacade = inject(ProjectsFacade);
  private store = inject(Store);
  private destroyRef = inject(DestroyRef);
  private wpService = inject(WorkPackagesService);

  /** Pre-set TC project ID (hides the project selector when embedded in project details) */
  readonly projectId = input<string | undefined>();

  /** Optional Trimble Connect project ID for the 3D flow when projectId is an internal ID */
  readonly trimbleConnectProjectId = input<string | undefined>();

  readonly created = output<CreateWorkPackageFormData>();
  readonly createdFor3D = output<CreatedFor3DEvent>();
  readonly cancelled = output<void>();

  // Two-step view: form -> modelSelect
  readonly viewStep = signal<'form' | 'modelSelect'>('form');

  // TC Projects loaded from Trimble Connect
  readonly tcProjects = signal<ProjectResponse[]>([]);
  readonly loadingProjects = signal(false);

  // Project selector
  readonly selectedProjectId = signal('');
  readonly projectOptions = computed(() => [
    { label: 'Select a project', value: '', disabled: true },
    ...this.tcProjects().map(p => ({ label: p.name, value: p.id })),
  ]);
  readonly showProjectSelector = computed(() => !this.projectId());

  // Prefix + Number
  readonly prefix = signal('WP');
  readonly numberSuffix = signal('001');
  readonly name = computed(() => {
    const p = this.prefix().trim();
    const n = this.numberSuffix().trim();
    if (!p) return '';
    return `${p}-${n}`;
  });

  // Details
  readonly startDate = signal('');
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
    const projects = this.tcProjects();

    const tcPid = this.trimbleConnectProjectId();
    if (tcPid) {
      const found = projects.find(p => p.id === tcPid);
      if (found) return found;
      // Mock TC ID doesn't match a real project — fall back to the first available project
      if (projects.length) return projects[0];
      return null;
    }
    const pid = this.projectId() || this.selectedProjectId();
    if (!pid) return null;
    return projects.find(p => p.id === pid) ?? null;
  });

  /** True when we have enough context to offer the "Create + Add 3D" flow */
  readonly hasTcLink = computed(() => {
    // Show the button as soon as we know a TC link exists OR a real project resolved
    if (this.trimbleConnectProjectId() && !this.loadingProjects()) {
      return !!this.activeProject();
    }
    if (this.trimbleConnectProjectId()) return true;
    return !!this.activeProject();
  });

  private readonly MODEL_EXTENSIONS = ['ifc', 'trb', 'rvt', 'nwd', 'nwc', 'dwg', 'skp'];

  readonly availableModels = computed(() => {
    return this.tcFiles().filter(f => {
      if (f.tp?.toLowerCase() !== 'file') return false;
      const ext = (f.nm || '').split('.').pop()?.toLowerCase() || '';
      return this.MODEL_EXTENSIONS.includes(ext);
    });
  });

  readonly modelOptions = computed(() => [
    { label: 'Select a model', value: '', disabled: true },
    ...this.availableModels().map(f => ({
      label: `${f.nm || 'Unknown'} (${this.formatFileSize(f.sz)})`,
      value: f.id,
    })),
  ]);

  readonly selectedModel = computed(() =>
    this.availableModels().find(f => f.id === this.selectedModelId())
  );

  // Accordion state – only one section open at a time, null = all collapsed
  readonly activeSection = signal<'details' | 'dates' | 'tags' | null>('details');
  readonly detailsExpanded = computed(() => this.activeSection() === 'details');
  readonly datesExpanded = computed(() => this.activeSection() === 'dates');
  readonly tagsExpanded = computed(() => this.activeSection() === 'tags');

  readonly statusOptions = [
    { label: 'Draft', value: 'Draft' },
    { label: 'Ready', value: 'Ready' },
    { label: 'In Progress', value: 'In Progress' },
    { label: 'At Risk', value: 'At Risk' },
    { label: 'Complete', value: 'Complete' },
    { label: 'Hold', value: 'Hold' },
  ];

  readonly availableTags = AVAILABLE_TAGS;

  readonly filteredTagSuggestions = computed(() => {
    const q = this.tagInput().toLowerCase().trim();
    if (!q) return [];
    return this.availableTags
      .filter(tag => tag.toLowerCase().includes(q) && !this.tags().includes(tag))
      .slice(0, 10);
  });

  readonly tagExistsInAvailable = computed(() => {
    const q = this.tagInput().trim().toLowerCase();
    if (!q) return false;
    return this.availableTags.some(tag => tag.toLowerCase() === q);
  });

  readonly tagAlreadyAdded = computed(() => {
    const q = this.tagInput().trim().toLowerCase();
    if (!q) return false;
    return this.tags().some(tag => tag.toLowerCase() === q);
  });

  readonly statusBadgeColor = computed(() => STATUS_CONFIG[this.status()]?.color ?? 'secondary');

  // Workshop
  readonly workshops = signal<Workshop[]>([]);
  readonly workshopSlug = signal('');
  readonly workshopOptions = computed(() => [
    { label: 'None', value: '' },
    ...this.workshops().map(w => ({ label: w.name, value: w.slug })),
  ]);

  readonly isValid = computed(() => {
    const hasProject = this.projectId() || this.selectedProjectId();
    return (
      !!hasProject &&
      this.prefix().trim().length > 0 &&
      this.numberSuffix().trim().length > 0
    );
  });

  ngOnInit(): void {
    if (this.projectId()) {
      this.selectedProjectId.set(this.projectId()!);
    }

    // Auto-increment: scan existing WPs for the next available number
    const { next, padding } = this.wpService.getNextPackageNumber(this.prefix());
    this.numberSuffix.set(String(next).padStart(padding, '0'));

    // Load Trimble Connect projects
    this.loadingProjects.set(true);
    this.projectsFacade.allUserProjects$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(projects => {
        this.tcProjects.set(projects || []);
        this.loadingProjects.set(false);

        // Auto-select the first project so the 3D flow is available immediately
        if (projects?.length && !this.projectId() && !this.selectedProjectId()) {
          this.selectedProjectId.set(projects[0].id);
        }
      });
    this.projectsFacade.loadCustomerProjects();

    // Subscribe to TC files for the model-select step
    this.projectsFacade.filesAndFolders$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(files => {
        this.tcFiles.set(files || []);
        this.loadingTcFiles.set(false);
      });

    // Load workshops and pre-populate if only one exists
    this.wpService.getWorkshops()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(workshops => {
        this.workshops.set(workshops);
        if (workshops.length === 1) {
          this.workshopSlug.set(workshops[0].slug);
        }
      });
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.viewStep() === 'modelSelect') {
      this.viewStep.set('form');
    } else {
      this.cancelled.emit();
    }
  }

  // ============================================
  // FIELD HANDLERS
  // ============================================

  onProjectChange(event: any): void {
    const value = this.extractValue(event);
    if (value) {
      this.selectedProjectId.set(value);
      this.activeSection.set('details');
    }
  }

  onPrefixInputChange(event: any): void {
    const value = this.extractValue(event);
    this.prefix.set(value);
    if (value.trim()) {
      const { next, padding } = this.wpService.getNextPackageNumber(value.trim());
      this.numberSuffix.set(String(next).padStart(padding, '0'));
    }
  }

  onNumberChange(event: any): void {
    this.numberSuffix.set(this.extractValue(event));
  }

  onDateInputChange(event: any, which: 'start' | 'due'): void {
    const value = this.extractValue(event);
    if (which === 'start') {
      this.startDate.set(value);
    } else {
      this.dueDate.set(value);
    }
  }

  onStatusChange(event: any): void {
    const value = this.extractValue(event) as WorkPackageStatus;
    if (value) {
      this.status.set(value);
    }
  }

  onWorkshopChange(event: any): void {
    this.workshopSlug.set(this.extractValue(event));
  }

  onDescriptionChange(event: any): void {
    this.description.set(this.extractValue(event));
  }

  onVdcDueDateChange(event: any): void {
    this.vdcDueDate.set(this.extractValue(event));
  }

  onFabricationStartDateChange(event: any): void {
    this.fabricationStartDate.set(this.extractValue(event));
  }

  /**
   * Extract the string value from a Modus web component event.
   * Modus WC Angular wrappers emit CustomEvents where the native
   * input event is nested at event.detail, so the value lives at
   * event.detail.target.value for text/date inputs, or
   * event.detail (string) for select components.
   */
  private extractValue(event: any): string {
    if (typeof event === 'string') return event;
    return (
      event?.detail?.target?.value ??
      event?.target?.value ??
      event?.detail?.value ??
      (typeof event?.detail === 'string' ? event.detail : '')
    );
  }

  // ============================================
  // ACCORDION HANDLERS
  // ============================================

  onSectionToggle(section: 'details' | 'dates' | 'tags', event: any): void {
    const expanded = event?.detail?.expanded ?? event?.expanded ?? false;
    if (expanded) {
      this.activeSection.set(section);
    } else if (this.activeSection() === section) {
      // Only clear when the *active* section is collapsed by the user;
      // ignore programmatic close events from non-active sections.
      this.activeSection.set(null);
    }
  }

  // ============================================
  // TAG HANDLERS
  // ============================================

  onTagInputChange(event: any): void {
    const value = this.extractValue(event);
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

  addTag(): void {
    const value = this.tagInput().trim();
    if (value && !this.tags().includes(value)) {
      this.tags.set([...this.tags(), value]);
      this.tagInput.set('');
      this.showTagDropdown.set(false);
    }
  }

  removeTag(tag: string): void {
    this.tags.set(this.tags().filter(t => t !== tag));
  }

  selectTagSuggestion(tag: string): void {
    if (!this.tags().includes(tag)) {
      this.tags.set([...this.tags(), tag]);
      this.tagInput.set('');
      this.showTagDropdown.set(false);
    }
  }

  // ============================================
  // MODEL HANDLERS
  // ============================================

  onModelChange(event: any): void {
    this.selectedModelId.set(this.extractValue(event));
  }

  // ============================================
  // STEP NAVIGATION
  // ============================================

  onCreateAdd3DClick(): void {
    this.selectedModelId.set('');
    this.loadTcProjectFiles();
    this.viewStep.set('modelSelect');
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

  // ============================================
  // ACTIONS
  // ============================================

  private buildFormData(): CreateWorkPackageFormData {
    const slug = this.workshopSlug();
    return {
      projectId: this.projectId() || this.selectedProjectId(),
      name: this.name().trim(),
      status: this.status(),
      dueDate: this.dueDate() || undefined,
      startDate: this.startDate(),
      vdcDueDate: this.vdcDueDate(),
      fabricationStartDate: this.fabricationStartDate(),
      description: this.description().trim(),
      tags: [...this.tags()],
      workshopSlug: slug || undefined,
    };
  }

  onCreate(): void {
    if (!this.isValid()) return;
    this.created.emit(this.buildFormData());
  }

  onCreateIn3DViewer(): void {
    if (!this.isValid() || !this.selectedModelId()) return;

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

  onCancel(): void {
    this.cancelled.emit();
  }
}
