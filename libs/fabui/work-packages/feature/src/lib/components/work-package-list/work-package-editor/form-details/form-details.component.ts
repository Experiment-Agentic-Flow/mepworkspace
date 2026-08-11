import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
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
import { IWorkPackage } from '@hcworkspace/fabui/work-packages/models';
import { WorkPackagesService } from '@hcworkspace/fabui/work-packages/data-access';
import { toObservable } from '@angular/core/rxjs-interop';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { PickListItem } from '@hcworkspace/fabui/shared/picklist/models';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { filter, finalize, map, startWith, switchMap, take, tap } from 'rxjs';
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
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./form-details.component.scss'],
})
export class WpFormDetailsComponent {
  readonly isCreating = input.required<boolean>();
  readonly workPackage = input<IWorkPackage | null>(null);
  readonly projectId = input<string | null>(null);

  readonly valueChange = output<Partial<DetailsFormValue>>();
  readonly validityChange = output<boolean>();
  readonly fetchingDefaultsChange = output<boolean>();
  readonly touched = output<void>();

  private readonly formBuilder = inject(FormBuilder);
  private readonly workPackagesService = inject(WorkPackagesService);
  private readonly pickListFacade = inject(PickListFacade);

  readonly picklists = signal<Record<string, PickListItem[]>>({});
  readonly statusOptions = computed<ISelectOption[]>(() => this.buildOptions('workpackageStatus'));
  readonly fetchingDefaults = signal(false);
  readonly statusIsReady = signal<boolean>(false);
  private _touched = false;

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
    prefix: this.formBuilder.control<string | null>(null, [Validators.required, Validators.maxLength(10)]),
    number: this.formBuilder.control<number | null>(null),
    description: this.formBuilder.control<string | null>(null, [Validators.maxLength(2000)]),
    status: this.formBuilder.control<string | null>(null, [Validators.required]),
    workshopId: this.formBuilder.control<AutocompleteAssociation | null>(null),
  });

  constructor() {
    this.pickListFacade.picklist$.pipe(take(1)).subscribe((picklists) => {
      const alreadyLoaded = picklists.some((list) => list?.name?.toLowerCase() === 'workpackagestatus');
      if (!alreadyLoaded) {
        this.pickListFacade.getPickList(['workpackageStatus']);
      }
    });
    this.pickListFacade.picklist$.pipe(takeUntilDestroyed()).subscribe((picklists) => {
      const mapped: Record<string, PickListItem[]> = {};
      picklists.forEach((list) => {
        if (list?.name) {
          mapped[list.name.toLowerCase()] = list.items ?? [];
        }
      });
      this.picklists.set(mapped);
    });

    // In create mode, fetch defaults when a projectId becomes available
    toObservable(this.projectId)
      .pipe(
        filter(() => this.isCreating()),
        filter((id): id is string => !!id),
        tap(() => this.setFetchingDefaults('project', true)),
        switchMap((projectId) =>
          this.workPackagesService
            .getCreationDefaults(projectId)
            .pipe(finalize(() => this.setFetchingDefaults('project', false)))
        ),
        takeUntilDestroyed()
      )
      .subscribe((defaults) => {
        this.form.patchValue(
          { prefix: defaults.lastPrefix ?? null, number: defaults.nextNumber ?? null },
          { emitEvent: false }
        );
        this.valueChange.emit({
          prefix: defaults.lastPrefix ?? null,
          number: defaults.nextNumber ?? null,
        });
        this.validityChange.emit(this.form.valid);
      });

    // In create mode, re-fetch defaults when prefix changes to update the number
    this.form.controls.prefix.valueChanges
      .pipe(
        filter(() => this.isCreating()),
        filter((prefix): prefix is string => !!prefix),
        tap(() => this.setFetchingDefaults('prefix', true)),
        switchMap((prefix) => {
          const projectId = this.projectId();
          if (!projectId) {
            this.setFetchingDefaults('prefix', false);
            return [];
          }
          return this.workPackagesService
            .getCreationDefaults(projectId, prefix)
            .pipe(finalize(() => this.setFetchingDefaults('prefix', false)));
        }),
        takeUntilDestroyed()
      )
      .subscribe((defaults) => {
        this.form.patchValue({ number: defaults.nextNumber ?? null }, { emitEvent: false });
      });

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
      this._touched = false;
      this.form.markAsPristine();
      if (!wp) {
        if (this.isCreating()) {
          this.form.patchValue(
            {
              prefix: null,
              number: null,
              description: null,
              status: 'draft',
              workshopId: null,
            },
            { emitEvent: false }
          );
          this.validityChange.emit(this.form.valid);
        }
        return;
      }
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
      this.updateWorkshopIdValidator((wp.status ?? '').toLowerCase() === 'ready');
      this.validityChange.emit(this.form.valid);
    });

    this.form.controls.status.valueChanges
      .pipe(startWith(this.form.controls.status.value), takeUntilDestroyed())
      .subscribe((status) => {
        this.updateWorkshopIdValidator(status?.toLowerCase() === 'ready');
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

    this.form.valueChanges
      .pipe(
        filter(() => this.form.dirty),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        if (!this._touched) {
          this._touched = true;
          this.touched.emit();
        }
      });
  }

  private setFetchingDefaults(source: 'project' | 'prefix', fetching: boolean): void {
    this.fetchingDefaults.set(fetching);
    this.fetchingDefaultsChange.emit(fetching);
    const opts = { emitEvent: false };
    if (fetching) {
      // Always disable number; only disable prefix when the project field triggered the fetch
      this.form.controls.number.disable(opts);
      if (source === 'project') {
        this.form.controls.prefix.disable(opts);
      }
    } else {
      this.form.controls.prefix.enable(opts);
      this.form.controls.number.enable(opts);
    }
  }

  private buildOptions(name: string): ISelectOption[] {
    const key = name.toLowerCase();
    const items = this.picklists()[key] ?? [];
    const emptyOption: ISelectOption = { label: '', value: '' };
    return [
      emptyOption,
      ...items.flatMap((item) => {
        const value = item.value ?? '';
        if (!value) return [];
        return [{ label: item.label ?? value, value }];
      }),
    ];
  }

  markAllAsTouched(): void {
    this.form.markAllAsTouched();
    this.validityChange.emit(this.form.valid);
  }

  private updateWorkshopIdValidator(isReady: boolean): void {
    this.statusIsReady.set(isReady);
    const workshopControl = this.form.controls.workshopId;
    if (isReady) {
      workshopControl.addValidators(Validators.required);
    } else {
      workshopControl.removeValidators(Validators.required);
    }
    workshopControl.updateValueAndValidity({ emitEvent: false });
    this.validityChange.emit(this.form.valid);
  }
}
