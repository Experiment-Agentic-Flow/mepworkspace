import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  computed,
  effect,
  inject,
  signal,
  viewChild,
  WritableSignal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, UrlTree } from '@angular/router';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { CreateProjectRequest, Project, UpdateProjectRequest } from '@hcworkspace/fabui/projects/models';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { buildReturnUrlLink, getReturnUrlParam } from '../../../return-url.helper';
import { featureScopeFactory } from '../../../transloco.scope';
import { ProjectWizardBasicsComponent } from '../project-wizard-basics/project-wizard-basics.component';
import { ProjectWizardHomeComponent } from '../project-wizard-home/project-wizard-home.component';
import { ProjectWizardIntegrationsComponent } from '../project-wizard-integrations/project-wizard-integrations.component';
import { ProjectWizardLocationComponent } from '../project-wizard-location/project-wizard-location.component';
import { ProjectWizardTagsComponent } from '../project-wizard-tags/project-wizard-tags.component';

import { FabuiLayoutComponent, FabuiModusWcModal } from '@hcworkspace/fabui/shared/common/ui';
import { ModusWcButton, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';

type WizardStepId = 'home' | 'integrations' | 'basics' | 'tags' | 'location';
interface WizardStep {
  readonly id: WizardStepId;
  readonly label: string;
  readonly description: string;
}

const CREATION_LOCKED_STEPS: readonly WizardStepId[] = ['home'] as const;

const WIZARD_STEPS: readonly WizardStep[] = [
  { id: 'home', label: 'Getting started', description: 'Decide how you want to configure integrations.' },
  { id: 'integrations', label: 'Integrations', description: 'Connect external project systems.' },
  { id: 'basics', label: 'Basics', description: 'Define core project details and schedule.' },
  { id: 'tags', label: 'Tags', description: 'Categorize the project for search and filtering.' },
  { id: 'location', label: 'Location', description: 'Specify location and shipping information.' },
] as const;

// Some initial values to make it easier to fill out the form
const INITIAL_PROJECT_DRAFT: Partial<Project> = {
  color: undefined, // Note color will be set based on the last project's color
  status: 'active', // FAB-392
  // Note that startDate is now set in wizard basics component
  projectType: '',
  tags: [],
};

const INITIAL_STEP_VALIDITY: Record<WizardStepId, boolean> = {
  home: false,
  integrations: false,
  basics: false,
  tags: false,
  location: false,
};

@Component({
  selector: 'fabui-project-wizard',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    ProjectWizardHomeComponent,
    ProjectWizardIntegrationsComponent,
    ProjectWizardBasicsComponent,
    ProjectWizardTagsComponent,
    ProjectWizardLocationComponent,
    FabuiLayoutComponent,
    FabuiModusWcModal,
    ModusWcButton,
    ModusWcIcon,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './project-wizard.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./project-wizard.component.scss'],
})
export class ProjectWizardComponent {
  readonly steps = WIZARD_STEPS;

  readonly integrationsComponent = viewChild(ProjectWizardIntegrationsComponent);
  readonly basicsComponent = viewChild(ProjectWizardBasicsComponent);

  private readonly projectsFacade = inject(ProjectsFacade);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly draft: WritableSignal<Partial<Project>> = signal({ ...INITIAL_PROJECT_DRAFT });
  readonly stepValidity: WritableSignal<Record<WizardStepId, boolean>> = signal({ ...INITIAL_STEP_VALIDITY });
  readonly currentStepIndex = signal(0);
  readonly furthestEnabledIndex = signal(0);
  readonly loading = signal(false);
  readonly error = signal<HttpErrorResponse | null>(null);
  readonly skipIntegrations = signal(false);
  readonly projectCreated = signal(false);
  readonly pendingRedirectAfterUpdate = signal(false);
  readonly pendingStepAdvanceIndex = signal<number | null>(null);
  readonly pendingNextWhenNotLoading = signal(false);
  readonly cancelConfirmOpen = signal(false);
  readonly returnUrl = signal<string | null>(null);

  readonly currentStep = computed(() => this.steps[this.currentStepIndex()]);
  readonly isFirstStep = computed(() => this.findPreviousIndex(this.currentStepIndex()) === -1);
  readonly isLastStep = computed(() => this.currentStepIndex() === this.steps.length - 1);
  readonly completedStepsCount = computed(() => Object.values(this.stepValidity()).filter(Boolean).length);
  readonly progress = computed(() =>
    this.steps.length === 0 ? 0 : Math.min(1, this.completedStepsCount() / this.steps.length)
  );
  readonly canAdvance = computed(() => this.stepValidity()[this.currentStep().id] ?? false);
  readonly canSubmit = computed(() => this.steps.every((step) => this.stepValidity()[step.id]));

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.applyStepFromQuery(params.get('step'));
      const returnUrl = getReturnUrlParam(params);
      if (returnUrl !== this.returnUrl()) {
        this.returnUrl.set(returnUrl);
      }
    });

    effect(() => {
      const stepId = this.currentStep().id;
      this.updateStepQueryParam(stepId);
    });

    this.projectsFacade.loading$.pipe(takeUntilDestroyed()).subscribe((isLoading) => {
      this.loading.set(isLoading);
      if (!isLoading && this.pendingNextWhenNotLoading()) {
        this.pendingNextWhenNotLoading.set(false);
        this.next();
      }
    });
    this.projectsFacade.error$.pipe(takeUntilDestroyed()).subscribe((res) => {
      this.error.set(res instanceof HttpErrorResponse ? res : null);
      if (res) {
        this.pendingRedirectAfterUpdate.set(false);
        this.pendingStepAdvanceIndex.set(null);
      }
    });
    this.projectsFacade.createProjectSuccess$
      .pipe(takeUntilDestroyed())
      .subscribe((action) => this.handleCreateSuccess(action?.project));
    this.projectsFacade.updateProjectSuccess$.pipe(takeUntilDestroyed()).subscribe(() => this.handleUpdateSuccess());
  }

  onStepValueChange(stepId: WizardStepId, partial: Partial<Project>): void {
    if (!partial) {
      return;
    }
    this.draft.update((current) => ({ ...current, ...partial }));
  }

  onStepValidityChange(stepId: WizardStepId, isValid: boolean): void {
    if (this.isStepSkipped(stepId)) {
      return;
    }
    this.stepValidity.update((state) => ({ ...state, [stepId]: isValid }));

    if (stepId === 'home' && !isValid) {
      const homeIndex = this.indexOf('home');
      if (homeIndex !== -1) {
        this.furthestEnabledIndex.set(homeIndex);
        if (this.currentStepIndex() > homeIndex) {
          this.currentStepIndex.set(homeIndex);
        }
      }
      return;
    }

    if (isValid) {
      const index = this.indexOf(stepId);
      if (index !== -1) {
        const nextIndex = this.findNextIndex(index);
        const targetIndex = nextIndex === -1 ? index : nextIndex;
        this.furthestEnabledIndex.update((furthest) => Math.max(furthest, targetIndex));
      }
    }
  }

  goToStep(stepId: WizardStepId): void {
    if (this.isStepSkipped(stepId)) {
      return;
    }
    const index = this.indexOf(stepId);
    if (index === -1 || index > this.furthestEnabledIndex()) {
      return;
    }

    const currentIndex = this.currentStepIndex();

    // Backward navigation � just move without triggering submission
    if (index <= currentIndex) {
      this.currentStepIndex.set(index);
      return;
    }

    // Forward navigation � apply the same submission logic as next()
    const currentStepId = this.currentStep().id;

    if (!this.canAdvance()) {
      if (currentStepId === 'integrations') {
        this.integrationsComponent()?.markAllAsTouched();
      }
      if (currentStepId === 'basics') {
        this.basicsComponent()?.markAllAsTouched();
      }
      return;
    }

    if (this.loading()) {
      this.pendingNextWhenNotLoading.set(true);
      return;
    }

    if (currentStepId === 'basics' && !this.projectCreated()) {
      this.submitCreate();
      return;
    }

    if (this.projectCreated()) {
      this.pendingStepAdvanceIndex.set(index);
      this.submitUpdate();
      return;
    }

    this.currentStepIndex.set(index);
    this.furthestEnabledIndex.update((furthest) => Math.max(furthest, index));
  }

  next(): void {
    const currentStepIdEarly = this.currentStep().id;
    if (!this.canAdvance()) {
      if (currentStepIdEarly === 'integrations') {
        this.integrationsComponent()?.markAllAsTouched();
      }
      if (currentStepIdEarly === 'basics') {
        this.basicsComponent()?.markAllAsTouched();
      }
      return;
    }
    if (this.loading()) {
      this.pendingNextWhenNotLoading.set(true);
      return;
    }

    const currentStepId = this.currentStep().id;
    if (currentStepId === 'basics' && !this.projectCreated()) {
      this.submitCreate();
      return;
    }

    const nextIndex = this.findNextIndex(this.currentStepIndex());
    if (nextIndex === -1) {
      return;
    }

    if (this.projectCreated()) {
      this.pendingStepAdvanceIndex.set(nextIndex);
      this.submitUpdate();
      return;
    }

    this.currentStepIndex.set(nextIndex);
    this.furthestEnabledIndex.update((furthest) => Math.max(furthest, nextIndex));
  }

  previous(): void {
    const previousIndex = this.findPreviousIndex(this.currentStepIndex());
    if (previousIndex === -1) {
      return;
    }
    this.currentStepIndex.set(previousIndex);
  }

  submit(): void {
    if (this.loading()) {
      return;
    }

    if (this.projectCreated()) {
      if (!this.canSubmit()) {
        return;
      }
      this.pendingRedirectAfterUpdate.set(true);
      this.submitUpdate();
      return;
    }

    if (!this.canSubmit()) {
      return;
    }

    this.submitCreate();
  }

  isStepActive(stepId: WizardStepId): boolean {
    return this.currentStep().id === stepId;
  }

  isStepCompleted(stepId: WizardStepId): boolean {
    if (this.isStepSkipped(stepId)) {
      return true;
    }
    return this.stepValidity()[stepId] ?? false;
  }

  isStepDisabled(stepId: WizardStepId): boolean {
    if (this.isStepSkipped(stepId)) {
      return true;
    }
    if (this.projectCreated() && this.isCreationLockedStep(stepId)) {
      return true;
    }
    const index = this.indexOf(stepId);
    return index > this.furthestEnabledIndex();
  }

  resetWizard(): void {
    this.draft.set({ ...INITIAL_PROJECT_DRAFT });
    this.stepValidity.set({ ...INITIAL_STEP_VALIDITY });
    this.currentStepIndex.set(0);
    this.furthestEnabledIndex.set(0);
    this.skipIntegrations.set(false);
    this.projectCreated.set(false);
    this.pendingRedirectAfterUpdate.set(false);
    this.pendingStepAdvanceIndex.set(null);
    this.onStepValidityChange('home', true);
  }

  cancelWizard(): void {
    this.cancelConfirmOpen.set(true);
  }

  cancelCancel(): void {
    this.cancelConfirmOpen.set(false);
  }

  confirmCancel(): void {
    this.cancelConfirmOpen.set(false);
    this.pendingRedirectAfterUpdate.set(false);
    this.resetWizard();
    const target = this.backLink();
    if (Array.isArray(target)) {
      void this.router.navigate(target);
      return;
    }
    void this.router.navigateByUrl(target);
  }

  backLink(): UrlTree | string[] {
    return buildReturnUrlLink(this.router, this.returnUrl());
  }

  onSkipIntegrationsChange(skip: boolean): void {
    this.skipIntegrations.set(skip);
    this.stepValidity.update((state) => ({ ...state, integrations: skip ? true : false }));

    if (!this.stepValidity().home) {
      return;
    }

    const integrationsIndex = this.indexOf('integrations');
    if (integrationsIndex === -1) {
      return;
    }
    if (skip) {
      const nextIndex = this.findNextIndex(integrationsIndex);
      const targetIndex = nextIndex === -1 ? integrationsIndex : nextIndex;
      this.furthestEnabledIndex.update((furthest) => Math.max(furthest, targetIndex));
      if (this.currentStep().id === 'integrations' && nextIndex !== -1) {
        this.currentStepIndex.set(nextIndex);
      }
    } else {
      this.furthestEnabledIndex.update((furthest) => Math.max(furthest, integrationsIndex));
    }
  }

  private handleCreateSuccess(project: Project | null | undefined): void {
    if (project) {
      this.draft.set({
        ...project,
        tags: project.tags ? [...project.tags] : [],
      });
    }
    this.projectCreated.set(true);
    this.stepValidity.update((state) => ({
      ...state,
      home: true,
      integrations: true,
      basics: true,
    }));
    const basicsIndex = this.indexOf('basics');
    if (basicsIndex !== -1) {
      const nextIndex = this.findNextIndex(basicsIndex);
      if (nextIndex !== -1) {
        this.currentStepIndex.set(nextIndex);
        this.furthestEnabledIndex.update((furthest) => Math.max(furthest, nextIndex));
      }
    }
  }

  //--- redirect to project list after last step (as per original design)
  //--- depending on filters/search set on list the new project might not be visible right away, which could be confusing
  //--- redirecting to project details page after last step might be better..

  private handleUpdateSuccess(): void {
    const pendingStepIndex = this.pendingStepAdvanceIndex();
    if (pendingStepIndex !== null) {
      this.pendingStepAdvanceIndex.set(null);
      this.currentStepIndex.set(pendingStepIndex);
      this.furthestEnabledIndex.update((furthest) => Math.max(furthest, pendingStepIndex));
      return;
    }

    if (!this.pendingRedirectAfterUpdate()) {
      return;
    }
    this.pendingRedirectAfterUpdate.set(false);
    const target = this.backLink();
    if (Array.isArray(target)) {
      void this.router.navigate(target);
      return;
    }
    void this.router.navigateByUrl(target);
  }

  private findNextIndex(currentIndex: number): number {
    for (let index = currentIndex + 1; index < this.steps.length; index += 1) {
      if (!this.isStepSkipped(this.steps[index].id)) {
        return index;
      }
    }
    return -1;
  }

  private findPreviousIndex(currentIndex: number): number {
    for (let index = currentIndex - 1; index >= 0; index -= 1) {
      if (!this.isStepSkipped(this.steps[index].id)) {
        return index;
      }
    }
    return -1;
  }

  private isStepSkipped(stepId: WizardStepId): boolean {
    if (this.projectCreated() && this.isCreationLockedStep(stepId)) {
      return true;
    }
    return stepId === 'integrations' && this.skipIntegrations();
  }

  private indexOf(stepId: WizardStepId): number {
    return this.steps.findIndex((step) => step.id === stepId);
  }

  private isCreationLockedStep(stepId: WizardStepId): boolean {
    return (CREATION_LOCKED_STEPS as readonly WizardStepId[]).includes(stepId);
  }

  private applyStepFromQuery(stepParam: string | null): void {
    const stepId = this.parseStepParam(stepParam);
    if (!stepId || this.isStepSkipped(stepId)) {
      return;
    }
    const index = this.indexOf(stepId);
    if (index === -1) {
      return;
    }
    this.currentStepIndex.set(index);
    this.furthestEnabledIndex.update((furthest) => Math.max(furthest, index));
  }

  private parseStepParam(stepParam: string | null): WizardStepId | null {
    if (!stepParam) {
      return null;
    }
    const match = this.steps.find((step) => step.id === stepParam);
    return match ? match.id : null;
  }

  private updateStepQueryParam(stepId: WizardStepId): void {
    if (this.route.snapshot.queryParamMap.get('step') === stepId) {
      return;
    }
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { step: stepId },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private submitCreate(): void {
    if (this.projectCreated() || this.loading()) {
      return;
    }
    if (!this.stepValidity().basics) {
      return;
    }

    const payload = this.buildCreatePayload();
    this.projectsFacade.createProject(payload, 'projects.project-create');
  }

  private submitUpdate(): void {
    if (!this.projectCreated() || this.loading()) {
      return;
    }
    const id = this.draft().id ?? null;
    if (!id) {
      return;
    }
    const payload = this.buildUpdatePayload();
    this.projectsFacade.updateProject(id, payload, 'projects.project-update');
  }

  private buildCreatePayload(): CreateProjectRequest {
    const currentDraft = this.draft();
    return {
      description: currentDraft.description ?? null,
      name: currentDraft.name ?? null,
      sequence: currentDraft.sequence ?? null,
      status: currentDraft.status ?? null,
      projectType: currentDraft.projectType ?? null,
      startDate: this.toDateOnly(currentDraft.startDate),
      color: currentDraft.color ?? null,
      company: currentDraft.company ?? null,
      jobsiteAddress: currentDraft.jobsiteAddress ?? null,
      notes: currentDraft.notes ?? null,
      number: currentDraft.number ?? null,
      prefix: currentDraft.prefix ?? null,
      projectPhoto: currentDraft.projectPhoto ?? null,
      estimatedCompletion: this.toDateOnly(currentDraft.estimatedCompletion),
      actualCompletion: this.toDateOnly(currentDraft.actualCompletion),
      suffix: currentDraft.suffix ?? null,
      tags: currentDraft.tags ? [...currentDraft.tags] : null,
      trimbleConnect: currentDraft.trimbleConnect ?? null,
      projectManagement: currentDraft.projectManagement ?? null,
      generalContractor: currentDraft.generalContractor ?? null,
    };
  }

  private buildUpdatePayload(): UpdateProjectRequest {
    const currentDraft = this.draft();
    return {
      description: currentDraft.description ?? null,
      name: currentDraft.name ?? null,
      sequence: currentDraft.sequence ?? null,
      status: currentDraft.status ?? null,
      projectType: currentDraft.projectType ?? null,
      startDate: this.toDateOnly(currentDraft.startDate),
      color: currentDraft.color ?? null,
      company: currentDraft.company ?? null,
      jobsiteAddress: currentDraft.jobsiteAddress ?? null,
      notes: currentDraft.notes ?? null,
      number: currentDraft.number ?? null,
      prefix: currentDraft.prefix ?? null,
      projectPhoto: currentDraft.projectPhoto ?? null,
      estimatedCompletion: this.toDateOnly(currentDraft.estimatedCompletion),
      actualCompletion: currentDraft.actualCompletion ?? null,
      suffix: currentDraft.suffix ?? null,
      tags: currentDraft.tags ? [...currentDraft.tags] : null,
      trimbleConnect: currentDraft.trimbleConnect ?? null,
      projectManagement: currentDraft.projectManagement ?? null,
      generalContractor: currentDraft.generalContractor ?? null,
    };
  }

  private toDateOnly(value: string | null | undefined): string | null {
    if (!value) {
      return null;
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return value;
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return null;
    }

    const year = parsed.getUTCFullYear();
    const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
    const day = String(parsed.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
