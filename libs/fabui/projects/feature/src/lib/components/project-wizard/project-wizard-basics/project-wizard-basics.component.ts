import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, input, InputSignal, output, signal, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  getProjectColors,
  isLightColor,
  ProjectColor,
  Project,
  ProjectStatus,
  TCProject,
} from '@hcworkspace/fabui/projects/model';
import {
  FabuiModusWcDate,
  FabuiModusWcText,
  FabuiModusWcTextarea,
  FabuiModusWcSelect,
  FabuiModusWcLabel,
  FabuiModusWCAutocomplete,
} from '@hcworkspace/fabui/shared/common/ui';
import type { ISelectOption, IInputFeedbackProp } from '@hcworkspace/fabui/shared/common/ui';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { PickListItem, PickListName } from '@hcworkspace/fabui/shared/picklist/model';
import { GeneralContractorAssociation } from '@hcworkspace/fabui/shared/settings';
import { GeneralContractorService } from '@hcworkspace/fabui/shared/settings/data-access';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';

import { TDateISODateTime } from '@hcworkspace/fabui/shared/common/model';

import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { ModusWcFileDropzone, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';
import { filter } from 'rxjs';

type BasicsFormGroup = FormGroup<{
  name: FormControl<string | null>;
  prefix: FormControl<string | null>;
  sequence: FormControl<string | null>;
  suffix: FormControl<string | null>;
  number: FormControl<string | null>;
  description: FormControl<string | null>;
  status: FormControl<string | null>;
  startDate: FormControl<string | null>;
  estimatedCompletion: FormControl<string | null>;
  projectType: FormControl<string | null>;
  generalContractor: FormControl<GeneralContractorAssociation | null>;
  assignedShop: FormControl<string | null>;
  color: FormControl<string | null>;
  projectPhoto: FormControl<string | null>;
}>;

type BasicsControlName = keyof BasicsFormGroup['controls'];
type FeedbackMessage = { key: string; message: string };

@Component({
  selector: 'fabui-project-wizard-basics',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslocoModule,
    ModusWcFileDropzone,
    ModusWcIcon,
    FabuiModusWcDate,
    FabuiModusWcText,
    FabuiModusWcTextarea,
    FabuiModusWcSelect,
    FabuiModusWcLabel,
    FabuiModusWCAutocomplete,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './project-wizard-basics.component.html',
  styleUrls: ['./project-wizard-basics.component.scss'],
})
export class ProjectWizardBasicsComponent {
  @ViewChild(ModusWcFileDropzone) private fileDropzone!: ModusWcFileDropzone;
  tcProjects: TCProject[] = [];
  private firstTime = true;
  private readonly suggestedProjectColor = signal<string | null>(null);
  readonly project: InputSignal<Partial<Project>> = input.required<Partial<Project>>();

  readonly valueChange = output<Partial<Project>>();
  readonly validityChange = output<boolean>();

  private readonly formBuilder = inject(FormBuilder);
  private readonly pickListFacade = inject(PickListFacade);
  private readonly projectsFacade = inject(ProjectsFacade);
  private readonly generalContractorService = inject(GeneralContractorService);

  readonly statuses = Object.values(ProjectStatus);
  readonly picklists = signal<Record<string, PickListItem[]>>({});
  private readonly validationMessages: Partial<Record<BasicsControlName, FeedbackMessage[]>> = {
    name: [
      { key: 'required', message: 'validation.projectNameRequired' },
      { key: 'minlength', message: 'validation.projectNameMinLength' },
    ],
    status: [{ key: 'required', message: 'validation.statusRequired' }],
    sequence: [{ key: 'required', message: 'validation.sequenceRequired' }],
  };
  readonly form: BasicsFormGroup = this.formBuilder.group({
    name: this.formBuilder.control<string | null>(null, {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    prefix: this.formBuilder.control<string | null>(null),
    sequence: this.formBuilder.control<string | null>(null, {
      validators: [Validators.required],
    }),
    suffix: this.formBuilder.control<string | null>(null),
    number: this.formBuilder.control<string | null>({ value: null, disabled: true }),
    description: this.formBuilder.control<string | null>(null),
    status: this.formBuilder.control<string | null>(null, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    startDate: this.formBuilder.control<string | null>(null),
    estimatedCompletion: this.formBuilder.control<string | null>(null),
    projectType: this.formBuilder.control<string | null>(null),
    generalContractor: this.formBuilder.control<GeneralContractorAssociation | null>(null),
    assignedShop: this.formBuilder.control<string | null>(null),
    color: this.formBuilder.control<string | null>(null),
    projectPhoto: this.formBuilder.control<string | null>(null),
  });

  readonly statusOptions = computed(() => this.buildOptions('status'));
  readonly projectTypeOptions = computed(() => this.buildOptions('projectType'));
  readonly shopOptions = computed(() => this.buildOptions('shopOption'));
  readonly projectColors: ProjectColor[] = getProjectColors();
  readonly isLightColor = isLightColor;

  readonly searchGeneralContractors = (nameFilter?: string) =>
    this.generalContractorService.searchGeneralContractors(nameFilter, 'projects.wizard-basics.general-contractor-search');
  readonly createGeneralContractor = (name: string) =>
    this.generalContractorService.createGeneralContractor(name, 'projects.wizard-basics.general-contractor-create');

  constructor() {
    this.projectsFacade.tcProjects$.pipe(takeUntilDestroyed()).subscribe((tcProjects) => {
      this.tcProjects = [...tcProjects];
    });

    this.projectsFacade.latestProjectColor$
      .pipe(
        filter((color): color is string => color !== null),
        // take(1),
        takeUntilDestroyed()
      )
      .subscribe((latestColor) => {
        this.suggestedProjectColor.set(this.getNextSequentialColor(latestColor));
      });
    this.projectsFacade.getLatestProjectColor('projects.wizard-basics');

    this.pickListFacade.getPickList(['status', 'projectType', 'shopOption']);
    this.pickListFacade.picklist$.pipe(takeUntilDestroyed()).subscribe((picklists) => {
      const mapped: Record<string, PickListItem[]> = {};
      picklists.forEach((list) => {
        if (list?.name) {
          mapped[list.name.toLowerCase()] = list.items ?? [];
        }
      });
      this.picklists.set(mapped);
    });

    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      const projectNumber = this.composeProjectNumber(value) ?? null;
      this.form.patchValue({ number: projectNumber }, { emitEvent: false });
      this.valueChange.emit(this.mapFormValueToProject(value));
      this.validityChange.emit(this.form.valid);
    });

    effect(() => {
      const draft = this.project();
      const suggestedProjectColor = this.suggestedProjectColor();
      draft.color = !!draft.id ? draft.color : suggestedProjectColor ?? this.projectColors[0].hex;

      // Set relevant Corsa Project info from the selected TC Project
      if (this.firstTime) {
        this.firstTime = false;
        const tcProjectId = this.project()?.trimbleConnect?.projectId ?? null;
        const tcProject = this.tcProjects.find((p) => p.id === tcProjectId);
        if (tcProject) {
          this.updateCorsaProjectFromTCProject(tcProject);
        }
      }

      //--- convert ISO UTC date string to local YYYY-MM-DD for modus date picker
      const localStartDate = draft.startDate
        ? this.inputValueFromDateObject(new Date(draft.startDate))
        : null;
      const localEstimatedCompletion = draft.estimatedCompletion
        ? this.inputValueFromDateObject(new Date(draft.estimatedCompletion))
        : null;
      const prefix = draft.prefix ?? null;
      const sequence = draft.sequence ?? null;
      const suffix = draft.suffix ?? null;
      const number =
        this.composeProjectNumber({
          ...this.form.value,
          prefix,
          sequence,
          suffix,
        }) ?? null;
      this.form.patchValue(
        {
          name: draft.name ?? null,
          prefix,
          sequence,
          suffix,
          number,
          description: draft.description ?? null,
          status: draft.status ?? null,
          startDate: localStartDate,
          estimatedCompletion: localEstimatedCompletion,
          projectType: draft.projectType ?? null,
          generalContractor: draft.generalContractor ?? null,
          assignedShop: draft.assignedShop ?? null,
          color: draft.color,
          projectPhoto: draft.projectPhoto ?? null,
        },
        { emitEvent: false }
      );
      this.form.updateValueAndValidity({ emitEvent: false });
      this.validityChange.emit(this.form.valid);
    });
  }

  private updateCorsaProjectFromTCProject(tcProject: TCProject) {
    const draft = this.project();
    draft.name = tcProject.name;
    draft.description = tcProject.description;
    draft.projectPhoto = tcProject.thumbnailUrl;
    draft.startDate = draft.startDate ? draft.startDate : tcProject.startDate;
    draft.estimatedCompletion = draft.estimatedCompletion ? draft.estimatedCompletion : tcProject.endDate;
    draft.trimbleConnect = {
      projectId: tcProject.id,
      region: tcProject.region as string,
    };
  }

  //--- get yyyy-mm-dd from (local) Date object for date input
  inputValueFromDateObject(date: Date): string {
    let d = new Date(date),
      month = '' + (d.getMonth() + 1),
      day = '' + d.getDate(),
      year = d.getFullYear();
    if (month.length < 2) {
      month = '0' + month;
    }
    if (day.length < 2) {
      day = '0' + day;
    }
    return [year, month, day].join('-');
  }

  private mapFormValueToProject(value: BasicsFormGroup['value']): Partial<Project> {
    //--- convert local yyyy-mm-dd to ISO UTC suitable for backend storage
    //--- convert local YYYY-MM-DD from modus date picker to ISO UTC for backend storage
    let utcStartDate: TDateISODateTime | null = null;
    if (value.startDate) {
      const dateObject = new Date(value.startDate);
      dateObject.setHours(0, 0, 0, 0); //set to local midnight
      utcStartDate = dateObject.toISOString() as TDateISODateTime;
    }
    let utcEstimatedCompletion: TDateISODateTime | null = null;
    if (value.estimatedCompletion) {
      const dateObject = new Date(value.estimatedCompletion);
      dateObject.setHours(0, 0, 0, 0); //set to local midnight
      utcEstimatedCompletion = dateObject.toISOString() as TDateISODateTime;
    }
    return {
      name: value.name ?? null,
      prefix: value.prefix ?? null,
      sequence: value.sequence ?? null,
      suffix: value.suffix ?? null,
      number: this.composeProjectNumber(value) ?? null,
      description: value.description ?? null,
      status: value.status ?? null,
      startDate: utcStartDate,
      estimatedCompletion: utcEstimatedCompletion,
      projectType: value.projectType ?? null,
      generalContractor: value.generalContractor ?? null,
      assignedShop: value.assignedShop ?? null,
      color: value.color ?? null,
      projectPhoto: value.projectPhoto ?? null,
    };
  }

  private composeProjectNumber(formValue: BasicsFormGroup['value'] = this.form.value): string | null {
    const parts = [formValue.prefix?.trim() ?? '', formValue.sequence?.trim() ?? '', formValue.suffix?.trim() ?? '']
      .filter((part) => part !== '')
      .map((part) => part.toUpperCase());
    return parts.length > 0 ? parts.join('-') : null;
  }

  private buildOptions(name: PickListName, fallback: PickListItem[] = []): ISelectOption[] {
    const key = name.toLowerCase();
    const items = this.picklists()[key] ?? [];
    const source = items.length > 0 ? items : fallback;

    const emptyOption: ISelectOption = { label: '', value: '' };
    return [emptyOption, ...source.flatMap((item) => {
      const value = item.value ?? '';
      if (!value) {
        return [];
      }

      return [{ label: item.label ?? value, value }];
    })];
  }

  markAllAsTouched(): void {
    this.form.markAllAsTouched();
    this.validityChange.emit(this.form.valid);
  }

  onPhotoChange(event: CustomEvent<FileList>): void {
    const files = event.detail;
    const file = files?.item(0) ?? null;
    if (!file) {
      this.form.patchValue({ projectPhoto: null });
      return;
    }

    if (!file.type.toLowerCase().startsWith('image/')) {
      this.form.patchValue({ projectPhoto: null });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      this.form.patchValue({ projectPhoto: result || null });
    };
    reader.onerror = () => {
      this.form.patchValue({ projectPhoto: null });
    };
    reader.readAsDataURL(file);
  }

  onPhotoPreviewClick(event: Event): void {
    //event.stopPropagation();
    /*
    if (this.form.get('projectPhoto')?.value) {
      this.form.patchValue({ projectPhoto: null });
    }
    */
  }

  onPhotoDeleteClick(event: Event): void {
    this.form.patchValue({ projectPhoto: null });
    this.fileDropzone?.reset();
  }

  onColorChange(color: string): void {
    const value = (color ?? '').trim();
    this.suggestedProjectColor.set(value);
    this.form.patchValue({
      color: value || null,
    });
  }

  onPaletteColorSelect(hex: string): void {
    this.onColorChange(hex);
  }

  private getNextSequentialColor(lastUsedColor: string | null): string | null {
    if (this.projectColors.length === 0) {
      return null;
    }

    const normalizedLastUsedColor = this.normalizeColorHex(lastUsedColor);
    if (!normalizedLastUsedColor) {
      return this.projectColors[0].hex;
    }

    const currentIndex = this.projectColors.findIndex(
      (paletteColor) => this.normalizeColorHex(paletteColor.hex) === normalizedLastUsedColor
    );
    if (currentIndex < 0) {
      return this.projectColors[0].hex;
    }

    const nextIndex = (currentIndex + 1) % this.projectColors.length;
    return this.projectColors[nextIndex].hex;
  }

  private normalizeColorHex(color: string | null | undefined): string | null {
    const trimmed = color?.trim();
    if (!trimmed) {
      return null;
    }

    return trimmed.toUpperCase();
  }

  getFeedback(controlName: BasicsControlName, t: (key: string) => string): IInputFeedbackProp | undefined {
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
}
