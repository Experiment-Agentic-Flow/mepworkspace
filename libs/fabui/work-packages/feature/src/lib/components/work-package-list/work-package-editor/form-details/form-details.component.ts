import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  output,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AutocompleteAssociation,
  FabuiModusWCAutocomplete,
  FabuiModusWcSelect,
  FabuiModusWcText,
  FabuiModusWcTextarea,
  ISelectOption,
  SearchAutocompleteItemsFn,
} from '@hcworkspace/fabui/shared/common/ui';
import {
  IWorkPackage,
  STATUS_CONFIG,
  WorkPackageStatus,
} from '@hcworkspace/fabui/work-packages/models';
import { WorkPackagesService } from '@hcworkspace/fabui/work-packages/data-access';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { map } from 'rxjs';
import { featureScopeFactory } from '../../../../transloco.scope';

export interface DetailsFormValue {
  prefix: string | null;
  number: number | null;
  description: string | null;
  status: string | null;
  workshopId: string | null;
}

type DetailsFormGroup = FormGroup<{
  prefix: FormControl<string | null>;
  number: FormControl<number | null>;
  description: FormControl<string | null>;
  status: FormControl<string | null>;
  workshopId: FormControl<AutocompleteAssociation | null>;
}>;

@Component({
  selector: 'fabui-wp-form-details',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslocoModule,
    FabuiModusWcText,
    FabuiModusWcTextarea,
    FabuiModusWcSelect,
    FabuiModusWCAutocomplete,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './form-details.component.html',
  styleUrls: ['./form-details.component.scss'],
})
export class WpFormDetailsComponent {
  readonly isCreating = input.required<boolean>();
  readonly workPackage = input<IWorkPackage | null>(null);

  readonly valueChange = output<Partial<DetailsFormValue>>();
  readonly validityChange = output<boolean>();

  private readonly formBuilder = inject(FormBuilder);
  private readonly workPackagesService = inject(WorkPackagesService);

  readonly statusOptions = computed<ISelectOption[]>(() =>
    (Object.keys(STATUS_CONFIG) as WorkPackageStatus[]).map((key) => ({
      label: STATUS_CONFIG[key].label,
      value: key,
    }))
  );

  readonly searchWorkshops: SearchAutocompleteItemsFn = (nameFilter?: string) =>
    this.workPackagesService
      .searchWorkshops(nameFilter ? { keyword: nameFilter } : {})
      .pipe(
        map((response) =>
          (response.data ?? [])
            .filter((w): w is { id: string; name: string } => !!w.id && !!w.name)
            .map((w) => ({ id: w.id, name: w.name }))
        )
      );

  readonly form: DetailsFormGroup = this.formBuilder.group({
    prefix: this.formBuilder.control<string | null>(null, [
      Validators.required,
      Validators.maxLength(10),
    ]),
    number: this.formBuilder.control<number | null>(null),
    description: this.formBuilder.control<string | null>(null, [Validators.maxLength(2000)]),
    status: this.formBuilder.control<string | null>(null, [Validators.required]),
    workshopId: this.formBuilder.control<AutocompleteAssociation | null>(null),
  });

  constructor() {
    // When not creating, prefix/number are immutable — disable those controls
    effect(() => {
      if (!this.isCreating()) {
        this.form.controls.prefix.disable({ emitEvent: false });
        this.form.controls.number.disable({ emitEvent: false });
      } else {
        this.form.controls.prefix.enable({ emitEvent: false });
        this.form.controls.number.enable({ emitEvent: false });
      }
    });

    // Pre-populate from existing work package (edit mode)
    effect(() => {
      const wp = this.workPackage();
      if (!wp) return;
      this.form.patchValue(
        {
          prefix: wp.prefix ?? null,
          number: wp.number ?? null,
          description: wp.description ?? null,
          status: wp.status ?? null,
          workshopId: wp.workshop ? { id: wp.workshop.id, name: wp.workshop.name } : null,
        },
        { emitEvent: false }
      );
      this.validityChange.emit(this.form.valid);
    });

    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      const raw = this.form.getRawValue();
      this.valueChange.emit({
        prefix: raw.prefix,
        number: raw.number,
        description: raw.description,
        status: raw.status,
        workshopId: raw.workshopId?.id ?? null,
      });
      this.validityChange.emit(this.form.valid);
    });
  }

  markAllAsTouched(): void {
    this.form.markAllAsTouched();
    this.validityChange.emit(this.form.valid);
  }
}
