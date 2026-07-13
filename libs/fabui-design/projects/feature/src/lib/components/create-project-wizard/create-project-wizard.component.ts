/**
 * Modus WC Stepper evaluation: modus-wc-stepper exists but is presentational only—it does not emit
 * step-click events. The wizard requires clickable steps that call goToStep(n) for navigation.
 * When modus-wc-stepper supports a stepClick/step-click event (or similar), this can be migrated.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, signal, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, UrlTree } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import {
  STORAGE_KEYS,
  PROJECT_COLOR_PALETTE,
  getColorName,
  generateInitials as generateInitialsHelper,
  extractModusValue,
  FeatureVisibilityService,
} from '@hcworkspace/fabui-design/shared/util';
import {
  DataAccessFacade,
  Project,
  ProjectStatus,
} from '@hcworkspace/fabui-design/shared/data-access';
import { ModalComponent } from '@hcworkspace/fabui-design/shared/feature';
import { ModusWcButtonComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { ModusWcDateFormatPipe } from '@hcworkspace/fabui-design/shared/util';
import {
  Step0SelectionComponent,
  Step1IntegrationsComponent,
  Step2BasicsComponent,
  Step3TagsComponent,
  Step4LocationComponent,
  Step5ContactsComponent,
  IntegrationsFormData,
  BasicsFormData,
  TagsFormData,
  LocationFormData,
  ContactsFormData,
  MOCK_TC_PROJECTS,
} from './steps';

// Select options interfaces
interface SelectOption {
  value: string;
  label: string;
}

// Enhanced contact structure
interface SavedContact {
  name: string;
  email?: string;
  roles: ('gc' | 'pm' | 'foreman' | 'superintendent')[]; // Roles this person has been used for
  lastUsed: number; // Timestamp
  initials?: string; // For avatar display
}

@Component({
  selector: 'fabui-create-project-wizard',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcIconComponent,
    ModalComponent,
    Step0SelectionComponent,
    Step1IntegrationsComponent,
    Step2BasicsComponent,
    Step3TagsComponent,
    Step4LocationComponent,
    Step5ContactsComponent,
  ],
  providers: [ModusWcDateFormatPipe],
  templateUrl: './create-project-wizard.component.html',
  styleUrls: ['./create-project-wizard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateProjectWizardComponent implements OnInit, CanComponentDeactivate {
  private readonly featureVisibility = inject(FeatureVisibilityService);
  // Wizard step management - Step 0 is the new initial selection step
  // Step 1: Integrations, Step 2: Basics, Step 3: Location, Step 4: Key Contacts
  currentStep = signal<0 | 1 | 2 | 3 | 4 | 5>(0);
  readonly showProjectWizardIntegrations = this.featureVisibility.isVisible('projectWizardIntegrations');
  readonly showProjectWizardTags = this.featureVisibility.isVisible('projectWizardTags');
  readonly showProjectWizardLocation = this.featureVisibility.isVisible('projectWizardLocation');
  readonly showProjectWizardContacts = this.featureVisibility.isVisible('projectWizardContacts');
  readonly showProjectWizardDecisionPage = this.featureVisibility.isVisible('projectWizardDecisionPage');
  readonly showProjectWizardConnectExisting = this.featureVisibility.isVisible('projectWizardConnectExisting');
  readonly visibleWizardSteps = computed<Array<1 | 2 | 3 | 4 | 5>>(() => {
    const steps: Array<1 | 2 | 3 | 4 | 5> = [];
    if (this.showProjectWizardIntegrations()) steps.push(1);
    steps.push(2);
    if (this.showProjectWizardTags()) steps.push(3);
    if (this.showProjectWizardLocation()) steps.push(4);
    if (this.showProjectWizardContacts()) steps.push(5);
    return steps;
  });

  // Project creation mode - tracks if user wants to create new or connect to existing
  projectCreationMode = signal<'new' | 'existing' | null>(null);

  // Key Contacts management
  // Enhanced contact structure with roles and metadata
  savedContacts = signal<SavedContact[]>([]);
  generalContractor = signal<string>('');
  projectManager = signal<string>('');
  shopForeman = signal<string>('');
  siteSuperintendent = signal<string>('');

  // Show "Copy from project" dropdown
  showCopyFromProject = signal(false);

  // Contact dropdown states
  showGCDropdown = signal(false);
  showPMDropdown = signal(false);
  showForemanDropdown = signal(false);
  showSuperintendentDropdown = signal(false);

  // Form state - single object maintained across all steps
  newProject = signal<Partial<Project>>({
    name: '',
    location: '',
    locationRegion: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    description: '',
    status: ProjectStatus.Active,
    teamSize: 1,
    budget: 0,
    spent: 0,
    completion: 0,
    startDate: undefined,
    estimatedCompletion: undefined,
    company: '',
    shippingCountry: 'Canada',
    additionalCountry: 'Canada',
    projectSightMode: 'create',
    trimbleConnectMode: 'create',
    autoSyncAccess: true,
    tags: [], // Initialize tags as empty array
  });

  // Tags step state
  projectTags = signal<string[]>([]);
  currentTagInput = signal<string>('');
  showTagDropdown = signal(false);
  filteredTagSuggestions = signal<string[]>([]);
  // Default tags that are always available
  availableTags = signal<string[]>([
    'Commercial',
    'Residential',
    'Industrial',
    'Infrastructure',
    'High Priority',
    'Low Priority',
    'Urgent',
    'HVAC',
    'Electrical',
    'Plumbing',
    'Mechanical',
    'Fire Protection',
    'Steel',
    'Piping',
    'Ductwork',
    'Sheet Metal',
    'New Construction',
    'Renovation',
    'Maintenance',
    'Phase 1',
    'Phase 2',
    'Phase 3',
  ]);

  // Integration card states
  projectSightActive = signal(false);
  trimbleConnectActive = signal(true); // Always ON by default

  // Cancel confirmation modal
  showCancelModal = signal(false);

  // Track if project is being created (API call in-flight)
  isCreatingProject = signal(false);

  // Track if the project was successfully created in the backend (after step 2)
  projectCreated = signal(false);
  createdProjectId = signal<string | null>(null);

  // Track if the modal was triggered by Cancel button (vs navigation guard)
  // This determines where to navigate when user confirms "Discard Changes"
  private cancelFromButton = false;

  // Track if we're in the process of discarding changes (to prevent guard from re-triggering)
  private isDiscardingChanges = false;

  // Navigation guard subject - resolves when user confirms or cancels navigation
  private navigationDecision$ = new Subject<boolean>();

  // Date picker config based on browser locale (navigator.language)
  // US locale uses mm/dd/yyyy and Sunday start, others use dd/mm/yyyy and Monday start
  private readonly isUSLocale = typeof navigator !== 'undefined' && navigator.language?.startsWith('en-US');
  datePickerFormat = signal<'dd-mm-yyyy' | 'dd/mm/yyyy' | 'mm-dd-yyyy' | 'mm/dd/yyyy' | 'yyyy-mm-dd' | 'yyyy/mm/dd'>(
    this.isUSLocale ? 'mm/dd/yyyy' : 'dd/mm/yyyy'
  );
  datePickerWeekStartDay = signal<'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday'>(
    this.isUSLocale ? 'sunday' : 'monday'
  );

  // Validation errors
  validationErrors = signal<Record<string, string>>({});

  // Step data aggregation (from child components)
  step1IntegrationsData = signal<IntegrationsFormData | null>(null);
  step2BasicsData = signal<BasicsFormData | null>(null);
  step3TagsData = signal<TagsFormData | null>(null);
  step4LocationData = signal<LocationFormData | null>(null);
  step5ContactsData = signal<ContactsFormData | null>(null);

  // Step validity tracking
  step1Valid = signal<boolean>(true);
  step2Valid = signal<boolean>(false);
  step3Valid = signal<boolean>(true);
  step4Valid = signal<boolean>(true);
  step5Valid = signal<boolean>(true);

  // Expose enums to template
  ProjectStatus = ProjectStatus;

  // Computed signal for project number
  projectNumber = computed(() => {
    const project = this.newProject();
    const parts = [project.prefix || '', project.sequence || '', project.suffix || ''].filter(
      (part) => part.trim() !== ''
    );
    const result = parts.length > 0 ? parts.join('-') : '';
    project.number = result;
    return result;
  });

  // Select options
  projectTypeSelectOptions = [
    { value: '', label: 'Please select' },
    { value: 'pipe', label: 'Pipe' },
    { value: 'mechanical', label: 'Mechanical' },
    { value: 'fire-protection', label: 'Fire Protection' },
    { value: 'hvac', label: 'HVAC' },
    { value: 'plumbing', label: 'Plumbing' },
    { value: 'electrical', label: 'Electrical' },
    { value: 'structural', label: 'Structural' },
    { value: 'sheet-metal', label: 'Sheet Metal' },
    { value: 'ductwork', label: 'Ductwork' },
    { value: 'sprinkler', label: 'Sprinkler' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'industrial', label: 'Industrial' },
    { value: 'residential', label: 'Residential' },
    { value: 'infrastructure', label: 'Infrastructure' },
  ];

  /** Basics step — Status (aligned with `ProjectStatus` wire values). */
  basicsStatusOptions: SelectOption[] = [
    { value: ProjectStatus.Active, label: 'Active' },
    { value: ProjectStatus.OnHold, label: 'On Hold' },
    { value: ProjectStatus.Completed, label: 'Completed' },
  ];

  locationOptions: SelectOption[] = [
    { value: '', label: 'Please select' },
    { value: 'north-america', label: 'North America' },
    { value: 'europe', label: 'Europe' },
    { value: 'asia-pacific', label: 'Asia Pacific' },
    { value: 'latin-america', label: 'Latin America' },
    { value: 'middle-east', label: 'Middle East' },
    { value: 'africa', label: 'Africa' },
  ];

  // Project color palette - shared constant
  projectColorPalette = PROJECT_COLOR_PALETTE;

  // Color dropdown state
  showColorDropdown = signal(false);

  constructor(
    public dataAccessFacade: DataAccessFacade,
    private router: Router,
    private modusWcDateFormatPipe: ModusWcDateFormatPipe
  ) {
    // Load projects to check for used colors
    this.dataAccessFacade.getProjects();

    // Load saved contacts from localStorage
    this.loadSavedContacts();

    // Subscribe to projects to initialize color when projects are loaded
    this.dataAccessFacade.projects$.pipe(takeUntilDestroyed()).subscribe((projects) => {
      // Initialize color after projects are loaded (only once)
      const currentProject = this.newProject();
      if (!currentProject.color) {
        const usedColors = new Set<string>();
        projects.forEach((project) => {
          if (project.color) {
            usedColors.add(project.color.toLowerCase());
          }
        });

        const unusedColors = this.projectColorPalette.filter((color) => !usedColors.has(color.toLowerCase()));
        const availableColors = unusedColors.length > 0 ? unusedColors : this.projectColorPalette;
        const randomIndex = Math.floor(Math.random() * availableColors.length);

        this.updateProjectField('color', availableColors[randomIndex]);
      }

      // Load existing tags from all projects and merge with defaults
      const allTags = new Set<string>(this.availableTags()); // Start with defaults
      projects.forEach((project) => {
        if (project.tags && Array.isArray(project.tags)) {
          project.tags.forEach((tag) => allTags.add(tag));
        }
      });
      this.availableTags.set(Array.from(allTags).sort());
    });

    // Subscribe to project creation success -- mark as created and advance to step 3
    this.dataAccessFacade.createProjectSuccess$.pipe(takeUntilDestroyed()).subscribe(({ project }) => {
      this.isCreatingProject.set(false);
      this.projectCreated.set(true);
      this.createdProjectId.set(project.id);
      this.validationErrors.set({});
      const next = this.nextVisibleStep(2);
      if (next) {
        this.currentStep.set(next);
      }
    });

    // Subscribe to project update success -- navigate to projects list
    this.dataAccessFacade.updateProjectSuccess$.pipe(takeUntilDestroyed()).subscribe(({ project }) => {
      this.isDiscardingChanges = true;
      this.router.navigate(['/projects'], {
        state: { scrollToProjectId: project.id },
      });
    });
  }

  ngOnInit(): void {
    if (!this.showProjectWizardDecisionPage()) {
      this.selectCreationMode('new');
    }
  }

  // Step navigation with custom flow based on creation mode
  nextStep(): void {
    if (!this.validateCurrentStep()) {
      return;
    }

    const current = this.currentStep();
    const next = this.nextVisibleStep(current);
    if (next) {
      this.currentStep.set(next);
    }
    // Step 5 (Key Contacts) is the last step for both modes
  }

  previousStep(): void {
    const current = this.currentStep();
    const prev = this.previousVisibleStep(current);
    if (prev) {
      this.currentStep.set(prev);
      return;
    }
    this.currentStep.set(0);
  }

  canGoBack(): boolean {
    return this.currentStep() > 0;
  }

  isLastStep(): boolean {
    const steps = this.visibleWizardSteps();
    if (steps.length === 0) return false;
    return this.currentStep() === steps[steps.length - 1];
  }

  // Check if integration mode selection should be disabled for a specific integration
  isIntegrationModeDisabled(integration: 'projectSight' | 'trimbleConnect'): boolean {
    // Both integrations have editable radio buttons
    return false;
  }

  // Check if Trimble Connect checkbox should be disabled
  isTrimbleConnectCheckboxDisabled(): boolean {
    // Trimble Connect is always required and cannot be unchecked (for both modes)
    return true;
  }

  // Check if Project Sight checkbox should be disabled
  isProjectSightCheckboxDisabled(): boolean {
    // Project Sight is always optional and editable
    return false;
  }

  // Select project creation mode and advance to next step
  selectCreationMode(mode: 'new' | 'existing'): void {
    this.projectCreationMode.set(mode);

    // Trimble Connect is always required for both modes
    this.trimbleConnectActive.set(true);

    // Pre-set the integration modes and navigation based on project creation mode
    if (mode === 'new') {
      // For new projects:
      // - Clear any prefilled data from previous "Connect to Existing" selection FIRST
      this.updateProjectField('name', '');
      this.updateProjectField('prefix', '');
      this.updateProjectField('sequence', '');
      this.updateProjectField('suffix', '');
      this.updateProjectField('startDate', undefined);
      this.updateProjectField('estimatedCompletion', undefined);
      this.updateProjectField('projectType', '');
      this.updateProjectField('status', ProjectStatus.Active);
      this.updateProjectField('description', '');
      this.projectTags.set([]);
      this.updateProjectField('tags', []);
      this.generalContractor.set('');
      this.updateProjectField('generalContractor', '');

      // Clear step data signals so child components re-initialize with empty data
      this.step1IntegrationsData.set(null);
      this.step2BasicsData.set(null);
      this.step3TagsData.set(null);
      this.step4LocationData.set(null);
      this.step5ContactsData.set(null);

      // Default to "create" mode for integrations
      this.updateProjectField('projectSightMode', 'create');
      this.updateProjectField('trimbleConnectMode', 'create');

      // Skip directly to Basics (step 2)
      // Integrations step is still accessible via stepper
      this.currentStep.set(2);
    } else {
      // For existing projects start at first visible step (integrations when enabled, else basics).
      this.currentStep.set(this.showProjectWizardIntegrations() ? 1 : 2);

      // Default to "link" mode for Trimble Connect (user can change to "create")
      this.updateProjectField('trimbleConnectMode', 'link');

      // Project Sight remains optional and editable
      this.updateProjectField('projectSightMode', 'link');

      // Prefill form with data from Trimble Connect when mode is "link"
      // Use setTimeout to ensure components are rendered before setting values
      setTimeout(() => {
        this.prefillFromTrimbleConnect();
      }, 0);
    }
  }

  // Step component output handlers
  onStep0ModeSelected(mode: 'new' | 'existing'): void {
    this.selectCreationMode(mode);
  }

  onStep1ValueChange(data: IntegrationsFormData): void {
    const previousMode = this.step1IntegrationsData()?.trimbleConnectMode;
    const previousTcProjectId = this.step1IntegrationsData()?.trimbleConnectProjectId;
    this.step1IntegrationsData.set(data);

    // Update project with integration data
    this.updateProjectField('trimbleConnectMode', data.trimbleConnectMode);
    this.writeTrimbleConnectField(data.trimbleConnectProjectId);
    this.updateProjectField('autoSyncAccess', data.autoSyncAccess);
    this.updateProjectField('projectSightMode', data.projectSightMode);
    if (data.projectSightPortfolio) {
      this.updateProjectField('projectSightPortfolio', data.projectSightPortfolio);
    }
    this.projectSightActive.set(data.projectSightActive);

    // Handle Trimble Connect mode changes
    if (data.trimbleConnectMode === 'link') {
      if (data.trimbleConnectProjectId && data.trimbleConnectProjectId !== previousTcProjectId) {
        this.prefillFromTrimbleConnect(data.trimbleConnectProjectName);
      } else if (previousMode !== 'link') {
        this.prefillFromTrimbleConnect();
      }
    } else if (data.trimbleConnectMode === 'create' && previousMode === 'link') {
      this.updateProjectField('name', '');
      this.updateProjectField('projectPhoto', undefined);
      this.writeTrimbleConnectField(undefined);
      this.step2BasicsData.set(null);
    }
  }

  /**
   * Set the canonical nested `trimbleConnect` field on the wizard draft project.
   * Clearing (undefined id) sets the field to `null` so downstream mappers treat it as unset.
   */
  private writeTrimbleConnectField(projectId: string | undefined): void {
    this.newProject.update((current) => {
      const region = current.trimbleConnect?.region ?? current.locationRegion ?? 'na';
      return {
        ...current,
        trimbleConnect: projectId ? { projectId, region } : null,
      };
    });
  }

  onStep1ValidityChange(valid: boolean): void {
    this.step1Valid.set(valid);
  }

  onStep2ValueChange(data: BasicsFormData): void {
    this.step2BasicsData.set(data);
    // Update project with basics data
    this.updateProjectField('name', data.name);
    this.updateProjectField('prefix', data.prefix);
    this.updateProjectField('sequence', data.sequence);
    this.updateProjectField('suffix', data.suffix);
    this.updateProjectField('startDate', data.startDate);
    this.updateProjectField('estimatedCompletion', data.estimatedCompletion);
    this.updateProjectField('projectType', data.projectType);
    this.updateProjectField('status', data.status);
    this.updateProjectField('description', data.description);

    // Clear validation errors for fields that now have values
    const errors = { ...this.validationErrors() };
    let hasChanges = false;

    if (data.name && data.name.trim().length > 0 && errors['name']) {
      delete errors['name'];
      hasChanges = true;
    }
    if (data.sequence && data.sequence.trim().length > 0 && errors['sequence']) {
      delete errors['sequence'];
      hasChanges = true;
    }
    if (data.status && data.status.trim().length > 0 && errors['status']) {
      delete errors['status'];
      hasChanges = true;
    }

    if (hasChanges) {
      this.validationErrors.set(errors);
    }
  }

  onStep2ValidityChange(valid: boolean): void {
    this.step2Valid.set(valid);

    if (valid) {
      const errors = { ...this.validationErrors() };
      delete errors['name'];
      delete errors['sequence'];
      delete errors['status'];
      this.validationErrors.set(errors);
    } else {
      const data = this.step2BasicsData();
      const errors = { ...this.validationErrors() };

      if (data?.name && data.name.trim().length > 0) {
        delete errors['name'];
      }
      if (data?.sequence && data.sequence.trim().length > 0) {
        delete errors['sequence'];
      }
      if (data?.status && data.status.trim().length > 0) {
        delete errors['status'];
      }

      this.validationErrors.set(errors);
    }
  }

  onStep2ColorChange(color: string): void {
    this.updateProjectField('color', color);
  }

  onStep2PhotoChange(photo: string | undefined): void {
    this.updateProjectField('projectPhoto', photo);
  }

  onStep2GeneralContractorChange(name: string): void {
    this.generalContractor.set(name);
    this.updateProjectField('generalContractor', name);
  }

  onStep2GeneralContractorCommitted(name: string): void {
    this.generalContractor.set(name);
    this.updateProjectField('generalContractor', name);
    this.saveContact(name, 'gc');
  }

  onStep3ValueChange(data: TagsFormData): void {
    this.step3TagsData.set(data);
    this.projectTags.set(data.tags);
    this.updateProjectField('tags', data.tags);
  }

  onStep3ValidityChange(valid: boolean): void {
    this.step3Valid.set(valid);
  }

  onStep4ValueChange(data: LocationFormData): void {
    this.step4LocationData.set(data);
    // Update project with location data
    this.updateProjectField('addressLine1', data.addressLine1);
    this.updateProjectField('addressLine2', data.addressLine2);
    this.updateProjectField('city', data.city);
    this.updateProjectField('state', data.state);
    this.updateProjectField('postalCode', data.postalCode);
    this.updateProjectField('country', data.country);
  }

  onStep4ValidityChange(valid: boolean): void {
    this.step4Valid.set(valid);
  }

  onStep5ValueChange(data: ContactsFormData): void {
    this.step5ContactsData.set(data);
    this.projectManager.set(data.projectManager);
    this.shopForeman.set(data.shopForeman);
    this.siteSuperintendent.set(data.siteSuperintendent);
  }

  onStep5ValidityChange(valid: boolean): void {
    this.step5Valid.set(valid);
  }

  // Helper methods to get initial data for step components
  getStep1InitialData(): IntegrationsFormData | null {
    const project = this.newProject();
    const existing = this.step1IntegrationsData();
    if (existing) return existing;

    const tcProjectId = project.trimbleConnect?.projectId ?? undefined;
    return {
      trimbleConnectMode: (project.trimbleConnectMode as 'create' | 'link') || 'create',
      trimbleConnectProjectId: tcProjectId,
      trimbleConnectProjectName: tcProjectId
        ? MOCK_TC_PROJECTS.find((p) => p.id === tcProjectId)?.name
        : undefined,
      autoSyncAccess: project.autoSyncAccess ?? true,
      projectSightActive: this.projectSightActive(),
      projectSightMode: (project.projectSightMode as 'create' | 'link') || 'create',
      projectSightPortfolio: project.projectSightPortfolio,
    };
  }

  /** Align Basics status dropdown with allowed values (Active default; legacy Planning maps to Active). */
  private normalizeBasicsStatus(status: Project['status'] | string | undefined): string {
    const s = status != null ? String(status).trim() : '';
    if (!s) {
      return ProjectStatus.Active;
    }
    if (s === ProjectStatus.Planning || s === 'pending' || s === 'planning') {
      return ProjectStatus.Active;
    }
    return s;
  }

  getStep2InitialData(): BasicsFormData | null {
    const project = this.newProject();
    const existing = this.step2BasicsData();
    if (existing) return existing;

    // Convert Date objects or ISO strings to YYYY-MM-DD format for the date picker
    const formatDate = (date: Date | string | undefined): string | undefined => {
      if (!date) return undefined;
      if (date instanceof Date) {
        return date.toISOString().split('T')[0];
      }
      // If it's an ISO string like "2024-01-15T00:00:00.000Z", extract date part
      if (typeof date === 'string' && date.includes('T')) {
        return date.split('T')[0];
      }
      // Already in correct format
      return date;
    };

    return {
      name: project.name || '',
      prefix: project.prefix,
      sequence: project.sequence || '',
      suffix: project.suffix,
      startDate: formatDate(project.startDate),
      estimatedCompletion: formatDate(project.estimatedCompletion),
      projectType: project.projectType || '',
      description: project.description,
      status: this.normalizeBasicsStatus(project.status),
    };
  }

  getStep4InitialData(): LocationFormData | null {
    const project = this.newProject();
    const existing = this.step4LocationData();
    if (existing) return existing;

    return {
      addressLine1: project.addressLine1 ?? project.jobsiteAddress?.addressLine1,
      addressLine2: project.addressLine2 ?? project.jobsiteAddress?.addressLine2,
      city: project.city ?? project.jobsiteAddress?.city,
      state: project.state ?? project.jobsiteAddress?.stateProvince,
      postalCode: project.postalCode ?? project.jobsiteAddress?.postalCode,
      country: project.country ?? project.jobsiteAddress?.country ?? undefined,
    };
  }

  getStep5InitialData(): ContactsFormData | null {
    const existing = this.step5ContactsData();
    if (existing) return existing;

    return {
      projectManager: this.projectManager(),
      shopForeman: this.shopForeman(),
      siteSuperintendent: this.siteSuperintendent(),
    };
  }

  /**
   * Prefill form with data from Trimble Connect.
   * Prefills: Project Name (from selected TC project, or fallback).
   * All other fields remain empty for user to fill.
   */
  private prefillFromTrimbleConnect(tcProjectName?: string): void {
    const name = tcProjectName || 'Downtown Office Complex';
    this.updateProjectField('name', name);
    this.step2BasicsData.set(null);
  }

  /**
   * Navigate to a specific step via stepper click
   * - Going back: always allowed (no validation)
   * - Going forward: requires validation of current step
   * - Step 0 (selection) cannot be navigated to once mode is selected
   */
  goToStep(step: 1 | 2 | 3 | 4 | 5): void {
    if (!this.visibleWizardSteps().includes(step)) {
      return;
    }

    // No-op if clicking current step
    if (this.currentStep() === step) {
      return;
    }

    // Don't allow navigation if no mode is selected yet
    if (this.projectCreationMode() === null) {
      return;
    }

    // Going back - always allowed
    if (step < this.currentStep()) {
      this.currentStep.set(step);
      return;
    }

    // Going forward - need to validate all steps in between
    let canProceed = true;

    // Validate each step from current to target-1
    for (let s = this.currentStep(); s < step; s++) {
      this.currentStep.set(s as 0 | 1 | 2 | 3 | 4 | 5);
      if (!this.validateCurrentStep()) {
        canProceed = false;
        break;
      }
    }

    if (canProceed) {
      this.currentStep.set(step);
    } else {
      // Stay on the step that failed validation (already set by the loop)
    }
  }

  /**
   * Check if a step is clickable
   * - Previous steps are always clickable
   * - Current step is not clickable (already active)
   * - Future steps are clickable (validation happens on click)
   */
  isStepClickable(step: 1 | 2 | 3 | 4 | 5): boolean {
    return step !== this.currentStep() && this.projectCreationMode() !== null && this.visibleWizardSteps().includes(step);
  }

  private nextVisibleStep(step: 0 | 1 | 2 | 3 | 4 | 5): 1 | 2 | 3 | 4 | 5 | null {
    const next = this.visibleWizardSteps().find((s) => s > step);
    return next ?? null;
  }

  private previousVisibleStep(step: 0 | 1 | 2 | 3 | 4 | 5): 1 | 2 | 3 | 4 | 5 | null {
    const prev = [...this.visibleWizardSteps()].reverse().find((s) => s < step);
    return prev ?? null;
  }

  // Step validation - now uses step validity signals
  validateCurrentStep(): boolean {
    const currentStep = this.currentStep();

    if (currentStep === 0) {
      // Step 0: Selection - no validation needed
      return true;
    } else if (currentStep === 1) {
      // Step 1: Integrations - always valid (no required fields)
      return this.step1Valid();
    } else if (currentStep === 2) {
      // Step 2: Basics - validate based on newProject() which is the source of truth
      const project = this.newProject();
      const errors: Record<string, string> = {};

      const hasName = project?.name && String(project.name).trim().length > 0;
      const hasSequence = project?.sequence && String(project.sequence).trim().length > 0;
      const hasStatus = project?.status && String(project.status).trim().length > 0;

      if (!hasName) {
        errors['name'] = 'Project name is required';
      }
      if (!hasSequence) {
        errors['sequence'] = 'Sequence is required';
      }
      if (!hasStatus) {
        errors['status'] = 'Status is required';
      }

      if (Object.keys(errors).length > 0) {
        this.validationErrors.set(errors);
        return false;
      }

      const currentErrors = { ...this.validationErrors() };
      delete currentErrors['name'];
      delete currentErrors['sequence'];
      delete currentErrors['status'];
      this.validationErrors.set(currentErrors);
      return true;
    } else if (currentStep === 3) {
      // Step 3: Tags - always valid (no required fields)
      return this.step3Valid();
    } else if (currentStep === 4) {
      // Step 4: Location (Site Address) - all fields are optional
      return this.step4Valid();
    } else if (currentStep === 5) {
      // Step 5: Key Contacts - always valid (no required fields)
      return this.step5Valid();
    }

    return true;
  }

  /** Keeps nested `jobsiteAddress` / `trimbleConnect` in sync with flat wizard fields for Corsa mappers. */
  private applyNestedProjectSync(p: Partial<Project>): Partial<Project> {
    const DEFAULT_REGION = 'na';
    const line1 = p.addressLine1 ?? p.shippingStreetAddress;
    const city = p.city ?? p.shippingCity;
    const st = p.state ?? p.shippingProvinceState;
    const zip = p.postalCode ?? p.shippingPostalCode;
    const hasAddress = !!(
      (line1 && String(line1).trim()) ||
      (city && String(city).trim()) ||
      (st && String(st).trim()) ||
      (zip && String(zip).trim())
    );

    let jobsiteAddress: Project['jobsiteAddress'] = p.jobsiteAddress;
    if (hasAddress) {
      jobsiteAddress = {
        addressLine1: line1 ? String(line1) : null,
        addressLine2: p.addressLine2 ? String(p.addressLine2) : null,
        city: city ? String(city) : null,
        stateProvince: st ? String(st) : null,
        postalCode: zip ? String(zip) : null,
        country: p.country ? String(p.country) : (p.shippingCountry ? String(p.shippingCountry) : null),
      };
    }

    const tcId = p.trimbleConnect?.projectId;
    const regionRaw = p.locationRegion || p.trimbleConnect?.region || DEFAULT_REGION;
    const region = (typeof regionRaw === 'string' ? regionRaw : DEFAULT_REGION).trim() || DEFAULT_REGION;

    let trimbleConnect: Project['trimbleConnect'];
    if (tcId != null && String(tcId).trim() !== '') {
      trimbleConnect = { projectId: String(tcId), region };
    } else {
      trimbleConnect = null;
    }

    return { ...p, jobsiteAddress, trimbleConnect };
  }

  // Form field handlers
  updateProjectField(field: string, value: string | number | boolean | Date | string[] | undefined): void {
    const current = this.newProject();
    const updated = this.applyNestedProjectSync({
      ...current,
      [field]: value,
    });
    this.newProject.set(updated);

    // Clear validation error for this field if it exists
    if (this.validationErrors()[field]) {
      const errors = { ...this.validationErrors() };
      delete errors[field];
      this.validationErrors.set(errors);
    }
  }

  // Event handlers for form inputs
  private extractEventValue(event: CustomEvent<string> | Event): string {
    return extractModusValue(event);
  }

  onModusInputChange(field: string, event: CustomEvent<string> | Event): void {
    const value = this.extractEventValue(event);
    this.updateProjectField(field, value);
  }

  onModusSelectChange(field: string, event: CustomEvent<string> | Event): void {
    const value = this.extractEventValue(event);
    this.updateProjectField(field, value);
  }

  onModusCheckboxChange(field: string, event: CustomEvent): void {
    const checked = event.detail;
    this.updateProjectField(field, checked);
  }

  onModusDateChange(field: string, event: CustomEvent<string> | Event): void {
    const pickerValue = this.extractEventValue(event);
    // Convert to ISO format for storage
    const isoValue = this.modusWcDateFormatPipe.transform(pickerValue, this.datePickerFormat(), 'iso8601');
    // If the date is cleared (empty string), set to undefined
    this.updateProjectField(field, isoValue || undefined);
  }

  onModusTextInputChange(field: string, event: CustomEvent<string> | Event): void {
    const value = this.extractEventValue(event);
    this.updateProjectField(field, value);
  }

  // Toggle color dropdown
  toggleColorDropdown(): void {
    this.showColorDropdown.update((value) => !value);
  }

  // Select a color from the dropdown
  selectColor(color: string): void {
    this.updateProjectField('color', color);
    this.showColorDropdown.set(false);
  }

  // Tags management
  addTag(): void {
    const tagInput = this.currentTagInput().trim();

    if (tagInput && !this.projectTags().includes(tagInput)) {
      this.projectTags.update((tags) => [...tags, tagInput]);
      this.updateProjectField('tags', this.projectTags());
      this.currentTagInput.set('');
      this.showTagDropdown.set(false);
    }
  }

  removeTag(tagToRemove: string): void {
    this.projectTags.update((tags) => tags.filter((tag) => tag !== tagToRemove));
    this.updateProjectField('tags', this.projectTags());
  }

  onTagInputChange(event: CustomEvent<string> | Event): void {
    const value = this.extractEventValue(event);
    this.currentTagInput.set(value);

    // Show dropdown with filtered suggestions if there's input
    if (value.trim().length > 0) {
      const filtered = this.availableTags()
        .filter((tag) => tag.toLowerCase().includes(value.toLowerCase()) && !this.projectTags().includes(tag))
        .slice(0, 5); // Limit to 5 suggestions

      this.filteredTagSuggestions.set(filtered);
      this.showTagDropdown.set(filtered.length > 0);
    } else {
      this.showTagDropdown.set(false);
    }
  }

  onTagInputEnter(event: Event): void {
    event.preventDefault();
    this.addTag();
  }

  onTagInputKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.addTag();
    }
  }

  selectTagSuggestion(tag: string): void {
    if (!this.projectTags().includes(tag)) {
      this.projectTags.update((tags) => [...tags, tag]);
      this.updateProjectField('tags', this.projectTags());
    }
    this.currentTagInput.set('');
    this.showTagDropdown.set(false);
  }

  onTagInputBlur(): void {
    // Delay to allow click on dropdown item
    setTimeout(() => {
      this.showTagDropdown.set(false);
    }, 200);
  }

  // Get validation feedback for a field
  getFieldFeedback(field: string): { level: 'error' | 'warning' | 'success'; message: string } | undefined {
    const error = this.validationErrors()[field];
    if (error) {
      return { level: 'error', message: error };
    }
    return undefined;
  }

  getColorName = getColorName;

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const photoUrl = e.target?.result as string;
        this.updateProjectField('projectPhoto', photoUrl);
      };
      reader.readAsDataURL(file);
    }
  }

  // Integration card handlers
  toggleProjectSight(): void {
    // Project Sight is always editable
    this.projectSightActive.update((value) => !value);
    if (!this.projectSightActive()) {
      // Clear project sight fields when deactivated
      this.updateProjectField('projectSightMode', undefined);
      this.updateProjectField('projectSightPortfolio', undefined);
    } else {
      // Set default mode based on project creation mode
      const mode = this.projectCreationMode();
      this.updateProjectField('projectSightMode', mode === 'existing' ? 'link' : 'create');
    }
  }

  toggleTrimbleConnect(): void {
    // Don't allow toggling if in "existing" mode (Trimble Connect is required)
    if (this.isTrimbleConnectCheckboxDisabled()) {
      return;
    }

    this.trimbleConnectActive.update((value) => !value);
    if (!this.trimbleConnectActive()) {
      // Clear trimble connect fields when deactivated
      this.updateProjectField('trimbleConnectMode', undefined);
    } else {
      // Set default mode when activated
      this.updateProjectField('trimbleConnectMode', 'create');
    }
  }

  onSelectChange(field: string, event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.updateProjectField(field, value);
  }

  // Create project at step 2 and continue to step 3
  createAndContinue(): void {
    if (!this.validateCurrentStep()) {
      return;
    }

    this.isCreatingProject.set(true);

    const formData = this.newProject();
    const gcValue = this.generalContractor();

    const project: Partial<Project> = {
      name: formData.name,
      prefix: formData.prefix,
      sequence: formData.sequence,
      suffix: formData.suffix,
      number: this.projectNumber(),
      projectType: formData.projectType,
      description: formData.description,
      color: formData.color,
      projectPhoto: formData.projectPhoto,
      generalContractor: gcValue,
      startDate: formData.startDate ? new Date(formData.startDate).toISOString() : undefined,
      endDate: formData.estimatedCompletion ? new Date(formData.estimatedCompletion).toISOString() : undefined,
      estimatedCompletion: formData.estimatedCompletion
        ? new Date(formData.estimatedCompletion).toISOString()
        : undefined,
      status: formData.status,
      trimbleConnectMode: formData.trimbleConnectMode,
      trimbleConnect: formData.trimbleConnect,
      autoSyncAccess: formData.autoSyncAccess,
      projectSightMode: formData.projectSightMode,
      projectSightPortfolio: formData.projectSightPortfolio,
    };

    this.dataAccessFacade.createProject(project);
  }

  // Save project -- updates the already-created project with steps 3-5 data
  saveProject(): void {
    if (!this.validateCurrentStep()) {
      return;
    }

    const id = this.createdProjectId();
    if (!id) {
      return;
    }

    const formData = this.newProject();
    const gcValue = this.generalContractor();
    const pmValue = this.projectManager();
    const foremanValue = this.shopForeman();
    const superintendentValue = this.siteSuperintendent();

    const project: Partial<Project> = {
      ...formData,
      number: this.projectNumber(),
      foreman: foremanValue,
      superintendent: superintendentValue,
      projectManager: pmValue,
      generalContractor: gcValue,
      tags: this.projectTags(),
      startDate: formData.startDate ? new Date(formData.startDate).toISOString() : undefined,
      endDate: formData.estimatedCompletion ? new Date(formData.estimatedCompletion).toISOString() : undefined,
      estimatedCompletion: formData.estimatedCompletion
        ? new Date(formData.estimatedCompletion).toISOString()
        : undefined,
      projectPhoto: formData.projectPhoto,
      shippingStreetAddress: formData.addressLine1,
      shippingCity: formData.city,
      shippingProvinceState: formData.state,
      shippingPostalCode: formData.postalCode,
      shippingCountry: formData.locationRegion,
      location: formData.addressLine1 || formData.city || '',
    };

    this.dataAccessFacade.updateProject(id, project);
  }

  // Check if form has any data filled in
  hasFormData(): boolean {
    const project = this.newProject();

    // Check if any field has been filled in
    return !!(
      project.name?.trim() ||
      project.prefix?.trim() ||
      project.sequence?.trim() ||
      project.suffix?.trim() ||
      project.projectType?.trim() ||
      project.startDate ||
      project.estimatedCompletion ||
      project.locationRegion?.trim() ||
      project.addressLine1?.trim() ||
      project.addressLine2?.trim() ||
      project.city?.trim() ||
      project.state?.trim() ||
      project.postalCode?.trim() ||
      project.projectPhoto ||
      project.projectSightMode ||
      project.projectSightPortfolio?.trim() ||
      project.trimbleConnectMode ||
      this.projectSightActive() ||
      this.trimbleConnectActive()
    );
  }

  // Cancel and navigate back (called from Cancel button)
  cancel(): void {
    // Check if form has data - if yes, show confirmation modal
    if (this.hasFormData()) {
      // Mark that this modal was triggered by Cancel button
      this.cancelFromButton = true;
      // Close any existing navigation guard subject (if guard was triggered first)
      if (this.navigationDecision$ && !this.navigationDecision$.closed) {
        this.navigationDecision$.complete();
      }
      // Create new subject for cancel button navigation
      this.navigationDecision$ = new Subject<boolean>();
      this.showCancelModal.set(true);
    } else {
      // No data, navigate immediately
      this.router.navigate(['/projects']);
    }
  }

  // Confirm cancel - user wants to discard changes
  confirmCancel(): void {
    this.showCancelModal.set(false);

    // If this was triggered by Cancel button, navigate to projects page
    if (this.cancelFromButton) {
      this.cancelFromButton = false;
      // Set flag to prevent guard from re-triggering during navigation
      this.isDiscardingChanges = true;
      // Close the navigation decision subject
      if (this.navigationDecision$ && !this.navigationDecision$.closed) {
        this.navigationDecision$.complete();
      }
      // Navigate to projects page
      this.router
        .navigate(['/projects'])
        .then(() => {
          // Reset flag after navigation completes
          this.isDiscardingChanges = false;
        })
        .catch(() => {
          // Reset flag even if navigation fails
          this.isDiscardingChanges = false;
        });
    } else {
      // This was triggered by navigation guard (user navigating to another page)
      // Set flag to prevent guard from re-triggering
      this.isDiscardingChanges = true;
      // Resolve the observable to allow the original navigation to proceed
      if (this.navigationDecision$ && !this.navigationDecision$.closed) {
        this.navigationDecision$.next(true);
        this.navigationDecision$.complete();
      }
      // Reset flag after a short delay to allow navigation to proceed
      setTimeout(() => {
        this.isDiscardingChanges = false;
      }, 100);
    }
  }

  // Cancel the cancel - user wants to continue editing
  cancelCancel(): void {
    this.showCancelModal.set(false);
    // Reset the cancel from button flag
    this.cancelFromButton = false;
    if (this.navigationDecision$ && !this.navigationDecision$.closed) {
      this.navigationDecision$.next(false);
      this.navigationDecision$.complete();
    }
  }

  // Handle modal closed event (X button or backdrop click)
  onModalClosed(): void {
    // When modal is closed via X or backdrop, treat as cancel (stay on page)
    this.cancelCancel();
  }

  // CanDeactivate guard implementation
  canDeactivate(): boolean | UrlTree | Observable<boolean | UrlTree> | Promise<boolean | UrlTree> {
    // If we're in the process of discarding changes, allow navigation immediately
    if (this.isDiscardingChanges) {
      return true;
    }

    // If an API call is in-flight (creating or updating), allow navigation
    if (this.isCreatingProject()) {
      return true;
    }

    // If no form data and project hasn't been created yet, allow navigation immediately
    if (!this.projectCreated() && !this.hasFormData()) {
      return true;
    }

    // If project was created, always show the modal (even if no additional form data)
    // so user is informed the project exists

    // If modal is already showing, return the existing observable
    if (this.showCancelModal()) {
      return this.navigationDecision$.asObservable();
    }

    // Mark that this is from navigation guard (not Cancel button)
    this.cancelFromButton = false;

    // Create new subject for this navigation attempt
    this.navigationDecision$ = new Subject<boolean>();

    // Show the modal
    this.showCancelModal.set(true);

    // Return observable that resolves when user makes a decision
    return this.navigationDecision$.asObservable();
  }

  // Get step title
  getStepTitle(step: number): string {
    switch (step) {
      case 0:
        return 'Selection';
      case 1:
        return 'Integrations';
      case 2:
        return 'Basics';
      case 3:
        return 'Tags';
      case 4:
        return 'Location';
      case 5:
        return 'Key Contacts';
      default:
        return '';
    }
  }

  // Check if step is complete (for stepper indicator)
  isStepComplete(step: number): boolean {
    const project = this.newProject();
    switch (step) {
      case 0:
        return this.projectCreationMode() !== null;
      case 1:
        return true; // Integrations is optional
      case 2:
        return !!(
          project.name?.trim() &&
          project.sequence?.trim() &&
          project.startDate &&
          project.estimatedCompletion &&
          project.projectType?.trim()
        );
      case 3:
        return true; // Tags is optional
      case 4:
        return true; // Site Address is optional
      case 5:
        return true; // Key Contacts is optional
      default:
        return false;
    }
  }

  // Get visible step number for display (since we're hiding step 0 from stepper)
  getVisibleStepNumber(step: number): number {
    // Step 0 is hidden, so step 1 shows as "1", step 2 as "2", step 3 as "3", step 4 as "4"
    return step;
  }

  // Contact Management Methods
  loadSavedContacts(): void {
    const saved = localStorage.getItem(STORAGE_KEYS.savedContacts);
    if (saved) {
      try {
        const contacts = JSON.parse(saved);
        // Check if it's the old format (array of strings) and migrate
        if (Array.isArray(contacts) && contacts.length > 0 && typeof contacts[0] === 'string') {
          // Migrate old format to new format
          const migrated: SavedContact[] = contacts.map((name: string) => ({
            name,
            roles: [],
            lastUsed: Date.now(),
            initials: this.generateInitials(name),
          }));
          this.savedContacts.set(migrated);
          localStorage.setItem(STORAGE_KEYS.savedContacts, JSON.stringify(migrated));
        } else {
          this.savedContacts.set(contacts);
        }
      } catch (e) {
        this.savedContacts.set([]);
      }
    } else {
      // Add sample contacts for demo/testing purposes
      const sampleContacts: SavedContact[] = [
        { name: 'ABC Construction', roles: ['gc'], lastUsed: Date.now() - 43200000, initials: 'AC' },
        { name: 'BuildRight Inc', roles: ['gc'], lastUsed: Date.now() - 129600000, initials: 'BI' },
        { name: 'John Smith', roles: ['pm'], lastUsed: Date.now() - 86400000, initials: 'JS' },
        { name: 'Sarah Johnson', roles: ['pm', 'foreman'], lastUsed: Date.now() - 172800000, initials: 'SJ' },
        { name: 'Mike Davis', roles: ['foreman'], lastUsed: Date.now() - 259200000, initials: 'MD' },
        { name: 'Emily Brown', roles: ['superintendent'], lastUsed: Date.now() - 345600000, initials: 'EB' },
        { name: 'Robert Wilson', roles: ['pm', 'superintendent'], lastUsed: Date.now() - 432000000, initials: 'RW' },
        { name: 'Lisa Anderson', roles: ['foreman'], lastUsed: Date.now() - 518400000, initials: 'LA' },
      ];
      this.savedContacts.set(sampleContacts);
    }
  }

  saveContact(contact: string, role: 'gc' | 'pm' | 'foreman' | 'superintendent'): void {
    if (!contact || contact.trim().length === 0) {
      return;
    }

    const trimmed = contact.trim();
    const current = this.savedContacts();
    const existing = current.find((c) => c.name.toLowerCase() === trimmed.toLowerCase());

    if (existing) {
      // Update existing contact - add role if not present, update lastUsed
      if (!existing.roles.includes(role)) {
        existing.roles.push(role);
      }
      existing.lastUsed = Date.now();
      this.savedContacts.set([...current]);
    } else {
      // Add new contact
      const newContact: SavedContact = {
        name: trimmed,
        roles: [role],
        lastUsed: Date.now(),
        initials: this.generateInitials(trimmed),
      };
      const updated = [...current, newContact];
      this.savedContacts.set(updated);
    }

    localStorage.setItem(STORAGE_KEYS.savedContacts, JSON.stringify(this.savedContacts()));
  }

  generateInitials = generateInitialsHelper;

  selectContact(role: 'gc' | 'pm' | 'foreman' | 'superintendent', contactName: string): void {
    if (role === 'gc') {
      this.generalContractor.set(contactName);
      this.showGCDropdown.set(false);
    } else if (role === 'pm') {
      this.projectManager.set(contactName);
      this.showPMDropdown.set(false);
    } else if (role === 'foreman') {
      this.shopForeman.set(contactName);
      this.showForemanDropdown.set(false);
    } else if (role === 'superintendent') {
      this.siteSuperintendent.set(contactName);
      this.showSuperintendentDropdown.set(false);
    }

    // Save the contact for future use with role
    this.saveContact(contactName, role);
  }

  onContactInputChange(role: 'gc' | 'pm' | 'foreman' | 'superintendent', event: CustomEvent<string> | Event): void {
    const value = this.extractEventValue(event);

    if (role === 'gc') {
      this.generalContractor.set(value);
      this.updateProjectField('generalContractor', value); // Save to project object
      this.showGCDropdown.set(value.trim().length > 0); // Only show if there's text
      this.showPMDropdown.set(false);
      this.showForemanDropdown.set(false);
      this.showSuperintendentDropdown.set(false);
    } else if (role === 'pm') {
      this.projectManager.set(value);
      this.updateProjectField('projectManager', value); // Save to project object
      this.showPMDropdown.set(value.trim().length > 0); // Only show if there's text
      this.showGCDropdown.set(false);
      this.showForemanDropdown.set(false);
      this.showSuperintendentDropdown.set(false);
    } else if (role === 'foreman') {
      this.shopForeman.set(value);
      this.updateProjectField('foreman', value); // Save to project object
      this.showForemanDropdown.set(value.trim().length > 0); // Only show if there's text
      this.showGCDropdown.set(false);
      this.showPMDropdown.set(false);
      this.showSuperintendentDropdown.set(false);
    } else if (role === 'superintendent') {
      this.siteSuperintendent.set(value);
      this.updateProjectField('superintendent', value); // Save to project object
      this.showSuperintendentDropdown.set(value.trim().length > 0); // Only show if there's text
      this.showGCDropdown.set(false);
      this.showPMDropdown.set(false);
      this.showForemanDropdown.set(false);
    }
  }

  onContactInputBlur(role: 'gc' | 'pm' | 'foreman' | 'superintendent'): void {
    // Save the contact when user finishes typing
    let contact = '';
    if (role === 'gc') {
      contact = this.generalContractor();
    } else if (role === 'pm') {
      contact = this.projectManager();
    } else if (role === 'foreman') {
      contact = this.shopForeman();
    } else if (role === 'superintendent') {
      contact = this.siteSuperintendent();
    }

    if (contact && contact.trim().length > 0) {
      this.saveContact(contact, role);
    }
  }

  toggleContactDropdown(role: 'gc' | 'pm' | 'foreman' | 'superintendent'): void {
    // Show dropdown on focus (don't toggle, always show)
    if (role === 'gc') {
      this.showGCDropdown.set(true);
      this.showPMDropdown.set(false);
      this.showForemanDropdown.set(false);
      this.showSuperintendentDropdown.set(false);
    } else if (role === 'pm') {
      this.showPMDropdown.set(true);
      this.showGCDropdown.set(false);
      this.showForemanDropdown.set(false);
      this.showSuperintendentDropdown.set(false);
    } else if (role === 'foreman') {
      this.showForemanDropdown.set(true);
      this.showGCDropdown.set(false);
      this.showPMDropdown.set(false);
      this.showSuperintendentDropdown.set(false);
    } else if (role === 'superintendent') {
      this.showSuperintendentDropdown.set(true);
      this.showGCDropdown.set(false);
      this.showPMDropdown.set(false);
      this.showForemanDropdown.set(false);
    }
  }

  getFilteredContacts(role: 'gc' | 'pm' | 'foreman' | 'superintendent'): SavedContact[] {
    let searchTerm = '';
    if (role === 'gc') {
      searchTerm = this.generalContractor();
    } else if (role === 'pm') {
      searchTerm = this.projectManager();
    } else if (role === 'foreman') {
      searchTerm = this.shopForeman();
    } else if (role === 'superintendent') {
      searchTerm = this.siteSuperintendent();
    }

    let filtered = this.savedContacts();

    // Role-based filtering: prioritize contacts who have been used in this role before
    filtered = [...filtered].sort((a, b) => {
      const aHasRole = a.roles.includes(role);
      const bHasRole = b.roles.includes(role);

      if (aHasRole && !bHasRole) return -1;
      if (!aHasRole && bHasRole) return 1;

      // If both have or don't have the role, sort by most recently used
      return b.lastUsed - a.lastUsed;
    });

    // Apply search filter if there's a search term
    if (searchTerm && searchTerm.trim().length > 0) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (contact) =>
          contact.name.toLowerCase().includes(term) || (contact.email && contact.email.toLowerCase().includes(term))
      );
    }

    return filtered;
  }
}
