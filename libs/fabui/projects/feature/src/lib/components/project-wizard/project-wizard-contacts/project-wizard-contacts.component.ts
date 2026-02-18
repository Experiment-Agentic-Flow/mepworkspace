import { Component, effect, inject, input, InputSignal, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Project } from '@hcworkspace/fabui/projects/models';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../../transloco.scope';

type ContactsFormGroup = FormGroup<{
  foreman: FormControl<string | null>;
  projectManager: FormControl<string | null>;
  architect: FormControl<string | null>;
  generalContractor: FormControl<string | null>;
  constructionManager: FormControl<string | null>;
  superintendent: FormControl<string | null>;
  fieldEngineer: FormControl<string | null>;
  customerContactPerson: FormControl<string | null>;
  customerEmail: FormControl<string | null>;
  customerPhone: FormControl<string | null>;
  shippingContactPerson: FormControl<string | null>;
  shippingContactPhone: FormControl<string | null>;
}>;
@Component({
  selector: 'fabui-project-wizard-contacts',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule],
  templateUrl: './project-wizard-contacts.component.html',
  styleUrls: ['./project-wizard-contacts.component.scss'],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class ProjectWizardContactsComponent {
  readonly project: InputSignal<Partial<Project>> = input.required<Partial<Project>>();

  readonly valueChange = output<Partial<Project>>();
  readonly validityChange = output<boolean>();

  private readonly formBuilder = inject(FormBuilder);

  readonly form: ContactsFormGroup = this.formBuilder.group({
    foreman: this.formBuilder.control<string | null>(null),
    projectManager: this.formBuilder.control<string | null>(null),
    architect: this.formBuilder.control<string | null>(null),
    generalContractor: this.formBuilder.control<string | null>(null),
    constructionManager: this.formBuilder.control<string | null>(null),
    superintendent: this.formBuilder.control<string | null>(null),
    fieldEngineer: this.formBuilder.control<string | null>(null),
    customerContactPerson: this.formBuilder.control<string | null>(null),
    customerEmail: this.formBuilder.control<string | null>(null),
    customerPhone: this.formBuilder.control<string | null>(null),
    shippingContactPerson: this.formBuilder.control<string | null>(null),
    shippingContactPhone: this.formBuilder.control<string | null>(null),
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
          foreman: draft.foreman ?? null,
          projectManager: draft.projectManager ?? null,
          architect: draft.architect ?? null,
          generalContractor: draft.generalContractor ?? null,
          constructionManager: draft.constructionManager ?? null,
          superintendent: draft.superintendent ?? null,
          fieldEngineer: draft.fieldEngineer ?? null,
          customerContactPerson: draft.customerContactPerson ?? null,
          customerEmail: draft.customerEmail ?? null,
          customerPhone: draft.customerPhone ?? null,
          shippingContactPerson: draft.shippingContactPerson ?? null,
          shippingContactPhone: draft.shippingContactPhone ?? null,
        },
        { emitEvent: false }
      );
      this.form.updateValueAndValidity({ emitEvent: false });
      this.validityChange.emit(this.form.valid);
    });
  }

  private mapFormValueToProject(value: ContactsFormGroup['value']): Partial<Project> {
    return {
      foreman: value.foreman ?? undefined,
      projectManager: value.projectManager ?? undefined,
      architect: value.architect ?? undefined,
      generalContractor: value.generalContractor ?? undefined,
      constructionManager: value.constructionManager ?? undefined,
      superintendent: value.superintendent ?? undefined,
      fieldEngineer: value.fieldEngineer ?? undefined,
      customerContactPerson: value.customerContactPerson ?? undefined,
      customerEmail: value.customerEmail ?? undefined,
      customerPhone: value.customerPhone ?? undefined,
      shippingContactPerson: value.shippingContactPerson ?? undefined,
      shippingContactPhone: value.shippingContactPhone ?? undefined,
    };
  }
}
