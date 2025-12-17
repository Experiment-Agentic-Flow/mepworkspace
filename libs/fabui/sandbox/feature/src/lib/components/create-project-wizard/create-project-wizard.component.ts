import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, UrlTree } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import {
  DataAccessFacade,
  Project,
  ProjectPriority,
  ProjectStatus,
} from '@hcworkspace/fabui/shared/data-access';
import { TranslocoModule } from '@jsverse/transloco';
import {
  ModusWcButton,
  ModusWcCheckbox,
  ModusWcDate,
  ModusWcSelect,
  ModusWcTextInput,
} from '@trimble-oss/moduswebcomponents-angular';
import { ModusWcDateFormatPipe } from '../../../../../../shared/util/src/lib/pipes/modus-wc-date.pipe';
import { ModalComponent } from '../../../../../../shared/feature/src/lib/components/modal/modal.component';

// Select options interfaces
interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'fabui-create-project-wizard',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    ModusWcButton,
    ModusWcTextInput,
    ModusWcSelect,
    ModusWcCheckbox,
    ModusWcDate,
    ModusWcDateFormatPipe,
    ModalComponent,
  ],
  providers: [ModusWcDateFormatPipe],
  templateUrl: './create-project-wizard.component.html',
  styleUrls: ['./create-project-wizard.component.scss'],
})
export class CreateProjectWizardComponent implements OnInit, CanComponentDeactivate {
  // Wizard step management
  currentStep = signal<1 | 2 | 3>(1);
  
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
    description: '',
    status: ProjectStatus.Planning,
    priority: ProjectPriority.Medium,
    materialType: 'mixed' as const,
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
  });

  // Integration card states
  projectSightActive = signal(false);
  trimbleConnectActive = signal(false);

  // Cancel confirmation modal
  showCancelModal = signal(false);
  
  // Track if project is being created or was successfully created
  // This prevents the discard changes modal from showing when navigating after successful creation
  isCreatingProject = signal(false);
  
  // Track if the modal was triggered by Cancel button (vs navigation guard)
  // This determines where to navigate when user confirms "Discard Changes"
  private cancelFromButton = false;
  
  // Track if we're in the process of discarding changes (to prevent guard from re-triggering)
  private isDiscardingChanges = false;
  
  // Navigation guard subject - resolves when user confirms or cancels navigation
  private navigationDecision$ = new Subject<boolean>();

  // Date picker configuration
  datePickerFormat = signal<'dd-mm-yyyy' | 'dd/mm/yyyy' | 'yyyy-mm-dd' | 'yyyy/mm/dd'>('dd/mm/yyyy');
  datePickerWeekStartDay = signal<'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday'>(
    'monday'
  );

  // Validation errors
  validationErrors = signal<Record<string, string>>({});

  // Expose enums to template
  ProjectStatus = ProjectStatus;
  ProjectPriority = ProjectPriority;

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

  locationOptions: SelectOption[] = [
    { value: '', label: 'Please select' },
    { value: 'north-america', label: 'North America' },
    { value: 'europe', label: 'Europe' },
    { value: 'asia-pacific', label: 'Asia Pacific' },
    { value: 'latin-america', label: 'Latin America' },
    { value: 'middle-east', label: 'Middle East' },
    { value: 'africa', label: 'Africa' },
  ];

  // Project color palette - colors that work well for project cards
  projectColorPalette: string[] = [
    '#0063a3', // Trimble Blue
    '#1e8a44', // Success Green
    '#fbad26', // Yellow/Amber
    '#e87722', // Orange
    '#8b5cf6', // Purple
    '#ec4899', // Pink
    '#06b6d4', // Cyan
    '#14b8a6', // Teal
    '#3b82f6', // Blue
    '#10b981', // Green
    '#f59e0b', // Amber
    '#f97316', // Orange
  ];

  constructor(
    public dataAccessFacade: DataAccessFacade,
    private router: Router,
    private modusWcDateFormatPipe: ModusWcDateFormatPipe
  ) {
    this.dataAccessFacade.setSandboxMode(true); // Enable sandbox (WIP/testing) mode
    this.dataAccessFacade.setMockDataMode(true); // Mock data (rather than real API endpoints)

    // Load projects to check for used colors
    this.dataAccessFacade.getProjects();

    // Subscribe to projects to initialize color when projects are loaded
    this.dataAccessFacade.projects$.pipe(takeUntilDestroyed()).subscribe(projects => {
      // Initialize color after projects are loaded (only once)
      const currentProject = this.newProject();
      if (!currentProject.color) {
        const usedColors = new Set<string>();
        projects.forEach(project => {
          if (project.color) {
            usedColors.add(project.color.toLowerCase());
          }
        });
        
        const unusedColors = this.projectColorPalette.filter(
          color => !usedColors.has(color.toLowerCase())
        );
        const availableColors = unusedColors.length > 0 ? unusedColors : this.projectColorPalette;
        const randomIndex = Math.floor(Math.random() * availableColors.length);
        this.updateProjectField('color', availableColors[randomIndex]);
      }
    });

    // Subscribe to project creation success to navigate back
    this.dataAccessFacade.createProjectSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      // Mark project as successfully created to allow navigation without discard modal
      this.isCreatingProject.set(true);
      // Clear validation errors
      this.validationErrors.set({});
      // Navigate back to sandbox projects page
      this.router.navigate(['/sandbox/projects']);
    });
  }

  ngOnInit(): void {
    // Component initialization - color is set in constructor subscription
  }


  // Step navigation
  nextStep(): void {
    if (this.validateCurrentStep()) {
      if (this.currentStep() < 3) {
        this.currentStep.set((this.currentStep() + 1) as 1 | 2 | 3);
      }
    }
  }

  previousStep(): void {
    if (this.currentStep() > 1) {
      this.currentStep.set((this.currentStep() - 1) as 1 | 2 | 3);
    }
  }

  canGoBack(): boolean {
    return this.currentStep() > 1;
  }

  isLastStep(): boolean {
    return this.currentStep() === 3;
  }

  /**
   * Navigate to a specific step via stepper click
   * - Going back: always allowed (no validation)
   * - Going forward: requires validation of current step
   */
  goToStep(step: 1 | 2 | 3): void {
    // No-op if clicking current step
    if (this.currentStep() === step) {
      return;
    }

    // Going back - always allowed
    if (step < this.currentStep()) {
      this.currentStep.set(step);
      return;
    }

    // Going forward - need to validate all steps in between
    let canProceed = true;
    const originalStep = this.currentStep();
    
    // Validate each step from current to target-1
    for (let s = this.currentStep(); s < step; s++) {
      this.currentStep.set(s as 1 | 2 | 3);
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
  isStepClickable(step: 1 | 2 | 3): boolean {
    return step !== this.currentStep();
  }

  // Step validation
  validateCurrentStep(): boolean {
    const project = this.newProject();
    const errors: Record<string, string> = {};

    if (this.currentStep() === 1) {
      // Step 1: Basics validation
      if (!project.name || project.name.trim().length === 0) {
        errors['name'] = 'Project name is required';
      }
      if (!project.sequence || project.sequence.trim().length === 0) {
        errors['sequence'] = 'Sequence is required';
      }
      if (!project.startDate) {
        errors['startDate'] = 'Start date is required';
      }
      if (!project.estimatedCompletion) {
        errors['estimatedCompletion'] = 'End date is required';
      }
      if (!project.projectType || project.projectType.trim().length === 0) {
        errors['projectType'] = 'Project type is required';
      }
    } else if (this.currentStep() === 2) {
      // Step 2: Location validation
      if (!project.locationRegion || project.locationRegion.trim().length === 0) {
        errors['locationRegion'] = 'Region / Location is required';
      }
    }
    // Step 3: Systems - no required fields, all optional

    this.validationErrors.set(errors);
    return Object.keys(errors).length === 0;
  }

  // Form field handlers
  updateProjectField(field: string, value: string | number | boolean | Date | undefined): void {
    const current = this.newProject();
    const updated = {
      ...current,
      [field]: value,
    };
    this.newProject.set(updated);

    // Clear validation error for this field if it exists
    if (this.validationErrors()[field]) {
      const errors = { ...this.validationErrors() };
      delete errors[field];
      this.validationErrors.set(errors);
    }
  }

  // Event handlers for form inputs
  onModusInputChange(field: string, event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? '';
    this.updateProjectField(field, value);
  }

  onModusSelectChange(field: string, event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? event.detail;
    this.updateProjectField(field, value);
  }

  onModusCheckboxChange(field: string, event: CustomEvent): void {
    const checked = event.detail;
    this.updateProjectField(field, checked);
  }

  onModusDateChange(field: string, event: any): void {
    let dateInputValue: string = event.detail.target.value;
    let dateISO: string = this.modusWcDateFormatPipe.transform(dateInputValue, this.datePickerFormat(), 'iso8601');
    this.updateProjectField(field, dateISO);
  }

  onModusTextInputChange(field: string, event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? '';
    this.updateProjectField(field, value);
  }

  onColorInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const color = input.value;
    this.updateProjectField('color', color);
  }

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
    this.projectSightActive.update(value => !value);
    if (!this.projectSightActive()) {
      // Clear project sight fields when deactivated
      this.updateProjectField('projectSightMode', undefined);
      this.updateProjectField('projectSightPortfolio', undefined);
    } else {
      // Set default mode when activated
      this.updateProjectField('projectSightMode', 'create');
    }
  }

  toggleTrimbleConnect(): void {
    this.trimbleConnectActive.update(value => !value);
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

  // Create project
  createProject(): void {
    // Validate all steps before creating
    if (!this.validateCurrentStep()) {
      return;
    }

    // Mark that we're creating a project to prevent discard modal on navigation
    this.isCreatingProject.set(true);
    
    const project = this.newProject();
    this.dataAccessFacade.createProject(project);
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
      this.router.navigate(['/sandbox/projects']);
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
      this.router.navigate(['/sandbox/projects']).then(() => {
        // Reset flag after navigation completes
        this.isDiscardingChanges = false;
      }).catch(() => {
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

    // If project is being created or was successfully created, allow navigation without modal
    if (this.isCreatingProject()) {
      return true;
    }

    // If no form data, allow navigation immediately
    if (!this.hasFormData()) {
      return true;
    }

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
      case 1:
        return 'Basics';
      case 2:
        return 'Location';
      case 3:
        return 'Integrations';
      default:
        return '';
    }
  }

  // Check if step is complete (for stepper indicator)
  isStepComplete(step: number): boolean {
    const project = this.newProject();
    switch (step) {
      case 1:
        return !!(
          project.name?.trim() &&
          project.sequence?.trim() &&
          project.startDate &&
          project.estimatedCompletion &&
          project.projectType?.trim()
        );
      case 2:
        return !!project.locationRegion?.trim();
      case 3:
        return true; // Step 3 is optional
      default:
        return false;
    }
  }
}

