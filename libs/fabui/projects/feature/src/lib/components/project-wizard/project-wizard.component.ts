import { Component, computed, inject, signal, WritableSignal, effect } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project, ProjectPriority, ProjectStatus } from '@hcworkspace/fabui/projects/models';
import { ProjectWizardHomeComponent } from './project-wizard-home/project-wizard-home.component';
import { ProjectWizardBasicsComponent } from './project-wizard-basics/project-wizard-basics.component';
import { ProjectWizardContactsComponent } from './project-wizard-contacts/project-wizard-contacts.component';
import { ProjectWizardIntegrationsComponent } from './project-wizard-integrations/project-wizard-integrations.component';
import { ProjectWizardLocationComponent } from './project-wizard-location/project-wizard-location.component';
import { ProjectWizardTagsComponent } from './project-wizard-tags/project-wizard-tags.component';
import { ModusWcButton, ModusWcModal } from '@trimble-oss/moduswebcomponents-angular';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';

type WizardStepId = 'home' | 'integrations' | 'basics' | 'tags' | 'location' | 'contacts';
interface WizardStep {
  readonly id: WizardStepId;
  readonly label: string;
  readonly description: string;
}

type WizardMessageType = 'error' | 'info' | 'warning' | 'success';

interface WizardMessageGroup {
  readonly groupName: string;
  readonly messageList: readonly string[];
}

interface WizardMessage {
  readonly type: WizardMessageType;
  readonly title: string;
  readonly messageGroups: readonly WizardMessageGroup[];
}

@Component({
  selector: 'fabui-project-wizard',
  standalone: true,
  imports: [
    ProjectWizardHomeComponent,
    ProjectWizardIntegrationsComponent,
    ProjectWizardBasicsComponent,
    ProjectWizardTagsComponent,
    ProjectWizardLocationComponent,
    ProjectWizardContactsComponent,
    ModusWcButton,
    ModusWcModal,
    TranslocoModule,
  ],
  templateUrl: './project-wizard.component.html',
  styleUrls: ['./project-wizard.component.scss'],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class ProjectWizardComponent {
  readonly steps = computed<readonly WizardStep[]>(() => [
    {
      id: 'home' as WizardStepId,
      label: this.translocoService.translate('projects.wizard.steps.home.label'),
      description: this.translocoService.translate('projects.wizard.steps.home.description'),
    },
    {
      id: 'integrations' as WizardStepId,
      label: this.translocoService.translate('projects.wizard.steps.integrations.label'),
      description: this.translocoService.translate('projects.wizard.steps.integrations.description'),
    },
    {
      id: 'basics' as WizardStepId,
      label: this.translocoService.translate('projects.wizard.steps.basics.label'),
      description: this.translocoService.translate('projects.wizard.steps.basics.description'),
    },
    {
      id: 'tags' as WizardStepId,
      label: this.translocoService.translate('projects.wizard.steps.tags.label'),
      description: this.translocoService.translate('projects.wizard.steps.tags.description'),
    },
    {
      id: 'location' as WizardStepId,
      label: this.translocoService.translate('projects.wizard.steps.location.label'),
      description: this.translocoService.translate('projects.wizard.steps.location.description'),
    },
    {
      id: 'contacts' as WizardStepId,
      label: this.translocoService.translate('projects.wizard.steps.contacts.label'),
      description: this.translocoService.translate('projects.wizard.steps.contacts.description'),
    },
  ]);

  readonly wizardTitle = computed(() => this.translocoService.translate('projects.wizard.title'));
  readonly wizardDescription = computed(() => this.translocoService.translate('projects.wizard.description'));

  private readonly projectsFacade = inject(ProjectsFacade);

  private readonly INITIAL_PROJECT_DRAFT: Partial<Project> = {
    status: ProjectStatus.Planning,
    priority: ProjectPriority.Medium,
    tags: [],
    autoSyncAccess: false,
    projectSightMode: 'create',
    trimbleConnectMode: 'create',
  };

  private readonly INITIAL_STEP_VALIDITY: Record<WizardStepId, boolean> = {
    home: false,
    integrations: false,
    basics: false,
    tags: false,
    location: false,
    contacts: false,
  };

  readonly draft: WritableSignal<Partial<Project>> = signal({ ...this.INITIAL_PROJECT_DRAFT });
  readonly stepValidity: WritableSignal<Record<WizardStepId, boolean>> = signal({ ...this.INITIAL_STEP_VALIDITY });
  readonly currentStepIndex = signal(0);
  readonly furthestEnabledIndex = signal(0);
  readonly loading = signal(false);
  readonly error = signal<HttpErrorResponse | null>(null);
  readonly skipIntegrations = signal(false);

  readonly currentStep = computed(() => this.steps()[this.currentStepIndex()]);
  readonly isFirstStep = computed(() => this.currentStepIndex() === 0);
  readonly isLastStep = computed(() => this.currentStepIndex() === this.steps().length - 1);
  readonly completedStepsCount = computed(() => Object.values(this.stepValidity()).filter(Boolean).length);
  readonly progress = computed(() =>
    this.steps().length === 0 ? 0 : Math.min(1, this.completedStepsCount() / this.steps().length)
  );
  readonly canAdvance = computed(() => this.stepValidity()[this.currentStep().id] ?? false);
  readonly canSubmit = computed(() => this.steps().every((step: WizardStep) => this.stepValidity()[step.id]));

  private wizardDialog = signal<HTMLDialogElement | null>(null);
  protected wizardModal: { open: () => void; close: () => void } = {
    open: () => {
      if (!this.wizardDialog()) {
        this.wizardDialog.set(document.querySelector<HTMLDialogElement>('#WizardMessageModal'));
      }
      const dialog = this.wizardDialog();
      if (dialog && !dialog.open) {
        dialog.showModal();
      }
    },
    close: () => {
      if (!this.wizardDialog()) {
        this.wizardDialog.set(document.querySelector<HTMLDialogElement>('#WizardMessageModal'));
      }
      const dialog = this.wizardDialog();
      if (dialog && dialog.open) {
        dialog.close();
      }
    },
  };
  protected wizardMessage = computed<WizardMessage | null>(() => this.resolveWizardMessage(this.error()));

  constructor(private translocoService: TranslocoService) {
    this.projectsFacade.loading$.pipe(takeUntilDestroyed()).subscribe((isLoading) => this.loading.set(isLoading));
    this.projectsFacade.error$
      .pipe(takeUntilDestroyed())
      .subscribe((res) => this.error.set(res instanceof HttpErrorResponse ? res : null));
    this.projectsFacade.createProjectSuccess$.pipe(takeUntilDestroyed()).subscribe(() => this.handleCreateSuccess());

    effect(() => {
      if (this.wizardMessage()) {
        this.wizardModal.open();
      }
    });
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
    this.currentStepIndex.set(index);
  }

  next(): void {
    if (!this.canAdvance()) {
      return;
    }
    const nextIndex = this.findNextIndex(this.currentStepIndex());
    if (nextIndex === -1) {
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
    if (!this.canSubmit() || this.loading()) {
      return;
    }

    const currentDraft = this.draft();
    const payload: Partial<Project> = {
      ...currentDraft,
      tags: currentDraft.tags ? [...currentDraft.tags] : [],
    };

    console.log('Submitting project with payload:', payload);

    this.projectsFacade.createProject(payload);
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
    const index = this.indexOf(stepId);
    return index > this.furthestEnabledIndex();
  }

  resetWizard(): void {
    this.draft.set({ ...this.INITIAL_PROJECT_DRAFT });
    this.stepValidity.set({ ...this.INITIAL_STEP_VALIDITY });
    this.currentStepIndex.set(0);
    this.furthestEnabledIndex.set(0);
    this.skipIntegrations.set(false);
    this.onStepValidityChange('home', true);
  }

  onSkipIntegrationsChange(skip: boolean): void {
    this.skipIntegrations.set(skip);
    this.stepValidity.update((state) => ({ ...state, integrations: skip ? true : false }));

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

  private handleCreateSuccess(): void {
    this.resetWizard();
  }

  private findNextIndex(currentIndex: number): number {
    for (let index = currentIndex + 1; index < this.steps().length; index += 1) {
      if (!this.isStepSkipped(this.steps()[index].id)) {
        return index;
      }
    }
    return -1;
  }

  private findPreviousIndex(currentIndex: number): number {
    for (let index = currentIndex - 1; index >= 0; index -= 1) {
      if (!this.isStepSkipped(this.steps()[index].id)) {
        return index;
      }
    }
    return -1;
  }

  private isStepSkipped(stepId: WizardStepId): boolean {
    return stepId === 'integrations' && this.skipIntegrations();
  }

  private indexOf(stepId: WizardStepId): number {
    return this.steps().findIndex((step) => step.id === stepId);
  }

  private resolveWizardMessage(error: HttpErrorResponse | null): WizardMessage | null {
    if (!error) {
      return null;
    }
    return {
      type: 'error',
      title: this.resolveErrorTitle(error),
      messageGroups: this.resolveErrorGroups(error),
    };
  }

  private resolveErrorTitle(error: HttpErrorResponse): string {
    return (
      this.normalizeString(error?.error?.title ?? this.translocoService.translate('projects.wizard.errorTitle')) ?? ''
    );
  }

  private resolveErrorGroups(error: HttpErrorResponse): readonly WizardMessageGroup[] {
    const extractedGroups: WizardMessageGroup[] = [];
    const errorData = error?.error?.errors ?? null;
    if (errorData && typeof errorData === 'object') {
      for (const [key, value] of Object.entries(errorData)) {
        const normalizedKey =
          this.normalizeString(key) ?? this.translocoService.translate('projects.wizard.errorGroup');
        const messages: string[] = [];
        if (Array.isArray(value)) {
          for (const item of value) {
            const normalizedMessage = this.normalizeString(item);
            if (normalizedMessage) {
              messages.push(normalizedMessage);
            }
          }
        }
        if (messages.length > 0) {
          extractedGroups.push({
            groupName: normalizedKey ?? '',
            messageList: messages,
          });
        }
      }
    }
    if (extractedGroups.length > 0) {
      return extractedGroups;
    }
    return [
      {
        groupName: this.translocoService.translate('projects.wizard.errorGroup') ?? '',
        messageList: [this.translocoService.translate('projects.wizard.unexpectedError')],
      },
    ];
  }

  private normalizeString(value: unknown): string | null {
    if (typeof value !== 'string') {
      return null;
    }
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
}
