import { CommonModule } from '@angular/common';
import { Component, effect, inject, input, InputSignal, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { TCProjectListMember } from '@hcworkspace/fabui/projects/model';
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
type IntegrationLinkCandidate = {
  id: string;
  displayName: string;
};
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
export class ProjectWizardIntegrationsComponent {
  tcProjects: TCProjectListMember[] = [];
  readonly project: InputSignal<Partial<ProjectWizardDraft>> = input.required<Partial<ProjectWizardDraft>>();

  readonly valueChange = output<Partial<ProjectWizardDraft>>();
  readonly validityChange = output<boolean>();

  private readonly formBuilder = inject(FormBuilder);
  private readonly projectsFacade = inject(ProjectsFacade);

  readonly projectSightModes: ReadonlyArray<ProjectSightMode> = ['none', 'create', 'link'];
  readonly trimbleConnectModes: ReadonlyArray<TrimbleConnectMode> = ['create', 'link'];
  readonly trimbleConnectLinkCandidates: ReadonlyArray<IntegrationLinkCandidate> = [
    { id: 'tc-project-100', displayName: 'Main Fabrication Project' },
    { id: 'tc-project-208', displayName: 'Prefabrication West Project' },
  ];
  readonly projectSightLinkCandidates: ReadonlyArray<IntegrationLinkCandidate> = [
    { id: 'ps-project-500', displayName: 'ProjectSight Retrofit Downtown' },
    { id: 'ps-project-812', displayName: 'ProjectSight Hospital Expansion' },
  ];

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
    this.projectsFacade.getTCProjects('project-getTCProjects');
    this.projectsFacade.tcProjects$.pipe(takeUntilDestroyed()).subscribe((tcProjects) => {
      this.tcProjects = tcProjects;
    });

    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      this.valueChange.emit(this.mapFormValueToProject(value));
      this.validityChange.emit(this.form.valid);
    });

    effect(() => {
      const draft = this.project();
      this.form.patchValue(
        {
          projectSightMode: draft.projectSightMode ?? 'none',
          projectSightPortfolio: draft.projectSightPortfolio ?? null,
          trimbleConnectMode: draft.trimbleConnectMode ?? 'create',
          autoSyncAccess: draft.autoSyncAccess ?? false,
          trimbleConnectLinkedProjectId: draft.trimbleConnectLinkedProjectId ?? null,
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
    const value = this.extractSelectValue(event, this.form.controls.trimbleConnectLinkedProjectId.value);
    this.form.controls.trimbleConnectLinkedProjectId.setValue(value);
    this.form.controls.trimbleConnectLinkedProjectId.markAsDirty();
    this.form.controls.trimbleConnectLinkedProjectId.markAsTouched();

    //!MW! TODO: Get TC Project & set relevant Corsa Project info from it...
    // Make a call to https://app.connect.trimble.com/tc/api/2.0/projects/{projectId} ?
    // (see https://app.swaggerhub.com/apis/Trimble-Connect/tcps/2.0#/Projects/GetProjectDetails)
  }

  onProjectSightLinkedProjectChange(event: CustomEvent<InputEvent>): void {
    const value = this.extractSelectValue(event, this.form.controls.projectSightLinkedProjectId.value);
    this.form.controls.projectSightLinkedProjectId.setValue(value);
    this.form.controls.projectSightLinkedProjectId.markAsDirty();
    this.form.controls.projectSightLinkedProjectId.markAsTouched();
  }

  buildSelectOptions(placeholderLabel: string, projectSight = false) {
    return [
      { label: placeholderLabel, value: '' },
      ...this.tcProjects.map((project) => ({ label: project.name, value: project.id })),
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
    return {
      projectSightMode: value.projectSightMode ?? 'create',
      projectSightPortfolio: value.projectSightPortfolio ?? null,
      trimbleConnectMode: value.trimbleConnectMode ?? 'create',
      autoSyncAccess: !!value.autoSyncAccess,
      trimbleConnectLinkedProjectId: value.trimbleConnectLinkedProjectId ?? null,
      projectSightLinkedProjectId: value.projectSightLinkedProjectId ?? null,
    };
  }
}
