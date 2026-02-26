import { Component, effect, inject, input, InputSignal, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Project } from '@hcworkspace/fabui/projects/models';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';

type LocationFormGroup = FormGroup<{
  location: FormControl<string>;
  locationRegion: FormControl<string | null>;
  addressLine1: FormControl<string>;
  addressLine2: FormControl<string | null>;
  city: FormControl<string>;
  state: FormControl<string>;
  postalCode: FormControl<string>;
  shippingStreetAddress: FormControl<string | null>;
  shippingCity: FormControl<string | null>;
  shippingProvinceState: FormControl<string | null>;
  shippingPostalCode: FormControl<string | null>;
  shippingCountry: FormControl<string | null>;
  shippingSpecialInstructions: FormControl<string | null>;
}>;

@Component({
  selector: 'fabui-project-wizard-location',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule],
  providers: [{ provide: TRANSLOCO_SCOPE, useFactory: featureScopeFactory, multi: true }],
  templateUrl: './project-wizard-location.component.html',
  styleUrls: ['./project-wizard-location.component.scss'],
})
export class ProjectWizardLocationComponent {
  readonly project: InputSignal<Partial<Project>> = input.required<Partial<Project>>();

  readonly valueChange = output<Partial<Project>>();
  readonly validityChange = output<boolean>();

  private readonly formBuilder = inject(FormBuilder);

  readonly form: LocationFormGroup = this.formBuilder.group({
    location: this.formBuilder.control<string>('', { nonNullable: true, validators: [Validators.required] }),
    locationRegion: this.formBuilder.control<string | null>(null),
    addressLine1: this.formBuilder.control<string>('', { nonNullable: true, validators: [Validators.required] }),
    addressLine2: this.formBuilder.control<string | null>(null),
    city: this.formBuilder.control<string>('', { nonNullable: true, validators: [Validators.required] }),
    state: this.formBuilder.control<string>('', { nonNullable: true, validators: [Validators.required] }),
    postalCode: this.formBuilder.control<string>('', { nonNullable: true, validators: [Validators.required] }),
    shippingStreetAddress: this.formBuilder.control<string | null>(null),
    shippingCity: this.formBuilder.control<string | null>(null),
    shippingProvinceState: this.formBuilder.control<string | null>(null),
    shippingPostalCode: this.formBuilder.control<string | null>(null),
    shippingCountry: this.formBuilder.control<string | null>(null),
    shippingSpecialInstructions: this.formBuilder.control<string | null>(null),
  });

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      this.valueChange.emit(this.mapFormValueToProject(value));
      this.validityChange.emit(this.form.valid);
    });

    effect(() => {
      const draft = this.project();
      this.form.patchValue(
        {
          location: draft.location ?? '',
          locationRegion: draft.locationRegion ?? null,
          addressLine1: draft.addressLine1 ?? '',
          addressLine2: draft.addressLine2 ?? null,
          city: draft.city ?? '',
          state: draft.state ?? '',
          postalCode: draft.postalCode ?? '',
          shippingStreetAddress: draft.shippingStreetAddress ?? null,
          shippingCity: draft.shippingCity ?? null,
          shippingProvinceState: draft.shippingProvinceState ?? null,
          shippingPostalCode: draft.shippingPostalCode ?? null,
          shippingCountry: draft.shippingCountry ?? null,
          shippingSpecialInstructions: draft.shippingSpecialInstructions ?? null,
        },
        { emitEvent: false }
      );
      this.form.updateValueAndValidity({ emitEvent: false });
      this.validityChange.emit(this.form.valid);
    });
  }

  private mapFormValueToProject(value: LocationFormGroup['value']): Partial<Project> {
    return {
      location: value.location ?? '',
      locationRegion: value.locationRegion ?? undefined,
      addressLine1: value.addressLine1 ?? undefined,
      addressLine2: value.addressLine2 ?? undefined,
      city: value.city ?? undefined,
      state: value.state ?? undefined,
      postalCode: value.postalCode ?? undefined,
      shippingStreetAddress: value.shippingStreetAddress ?? undefined,
      shippingCity: value.shippingCity ?? undefined,
      shippingProvinceState: value.shippingProvinceState ?? undefined,
      shippingPostalCode: value.shippingPostalCode ?? undefined,
      shippingCountry: value.shippingCountry ?? undefined,
      shippingSpecialInstructions: value.shippingSpecialInstructions ?? undefined,
    };
  }
}
