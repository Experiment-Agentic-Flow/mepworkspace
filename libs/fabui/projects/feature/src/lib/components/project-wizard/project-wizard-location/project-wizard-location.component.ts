import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  InputSignal,
  output,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Project } from '@hcworkspace/fabui/projects/models';
import { PickListFacade } from '@hcworkspace/fabui/shared/picklist/data-access';
import { PickListItem } from '@hcworkspace/fabui/shared/picklist/models';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';

import { FabuiModusWcText, FabuiModusWcSelect } from '@hcworkspace/fabui/shared/common/ui';
import type { ISelectOption } from '@hcworkspace/fabui/shared/common/ui';

type LocationFormGroup = FormGroup<{
  region: FormControl<string | null>;
  addressLine1: FormControl<string | null>;
  addressLine2: FormControl<string | null>;
  city: FormControl<string | null>;
  stateProvince: FormControl<string | null>;
  postalCode: FormControl<string | null>;
  country: FormControl<string | null>;
}>;

@Component({
  selector: 'fabui-project-wizard-location',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslocoModule, FabuiModusWcText, FabuiModusWcSelect],
  providers: [{ provide: TRANSLOCO_SCOPE, useFactory: featureScopeFactory, multi: true }],
  templateUrl: './project-wizard-location.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./project-wizard-location.component.scss'],
})
export class ProjectWizardLocationComponent {
  readonly project: InputSignal<Partial<Project>> = input.required<Partial<Project>>();

  readonly valueChange = output<Partial<Project>>();
  readonly validityChange = output<boolean>();

  private readonly formBuilder = inject(FormBuilder);
  private readonly pickListFacade = inject(PickListFacade);

  readonly form: LocationFormGroup = this.formBuilder.group({
    region: this.formBuilder.control<string | null>(null),
    addressLine1: this.formBuilder.control<string | null>(null),
    addressLine2: this.formBuilder.control<string | null>(null),
    city: this.formBuilder.control<string | null>(null),
    stateProvince: this.formBuilder.control<string | null>(null),
    postalCode: this.formBuilder.control<string | null>(null),
    country: this.formBuilder.control<string | null>(null),
  });

  readonly picklists = signal<Record<string, PickListItem[]>>({});
  readonly countryOptions = signal<PickListItem[]>([]);
  readonly regionOptions = signal<PickListItem[]>([]);

  readonly countrySelectOptions = computed<ISelectOption[]>(() => [
    { label: '', value: '' },
    ...this.countryOptions().flatMap((item) => {
      const value = (item.value ?? '').toUpperCase();
      if (!value) return [];
      return [{ label: item.label ?? value, value }];
    }),
  ]);

  constructor() {
    this.pickListFacade.getPickList(['country', 'locationRegion']);
    this.pickListFacade.picklist$.pipe(takeUntilDestroyed()).subscribe((picklists) => {
      const mapped: Record<string, PickListItem[]> = {};
      picklists.forEach((list) => {
        if (list?.name) {
          mapped[list.name.toLowerCase()] = list.items ?? [];
        }
      });
      this.picklists.set(mapped);
      this.countryOptions.set(this.picklists()['country'] ?? []);
      this.regionOptions.set(this.picklists()['locationregion'] ?? []);
    });

    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      this.valueChange.emit(this.mapFormValueToProject(value));
      this.validityChange.emit(this.form.valid);
    });

    effect(() => {
      const draft = this.project();
      const jobsiteAddress = draft.jobsiteAddress ?? {};
      this.form.patchValue(
        {
          region: jobsiteAddress.region ?? null,
          addressLine1: jobsiteAddress.addressLine1 ?? null,
          addressLine2: jobsiteAddress.addressLine2 ?? null,
          city: jobsiteAddress.city ?? null,
          stateProvince: jobsiteAddress.stateProvince ?? null,
          postalCode: jobsiteAddress.postalCode ?? null,
          country: jobsiteAddress.country ?? null,
        },
        { emitEvent: false }
      );
      this.form.updateValueAndValidity({ emitEvent: false });
      this.validityChange.emit(this.form.valid);
    });
  }

  markAllAsTouched(): void {
    this.form.markAllAsTouched();
    this.validityChange.emit(this.form.valid);
  }

  private mapFormValueToProject(value: LocationFormGroup['value']): Partial<Project> {
    return {
      jobsiteAddress: {
        region: value.region ?? null,
        addressLine1: value.addressLine1 ?? null,
        addressLine2: value.addressLine2 ?? null,
        city: value.city ?? null,
        stateProvince: value.stateProvince ?? null,
        postalCode: value.postalCode ?? null,
        //country: value.country ?? null,
        country: 'US', //!!! hardcoded to US as per pm request - FAB-399
      },
    };
  }
}
