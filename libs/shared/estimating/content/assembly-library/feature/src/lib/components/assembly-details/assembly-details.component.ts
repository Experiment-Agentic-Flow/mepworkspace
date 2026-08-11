import { Component, EventEmitter, Input, OnInit, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AssemblyDetailsGridComponent } from '../assembly-details-grid/assembly-details-grid.component';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';

import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';

export interface IAssemblyDetailsChange {
  assemblyName?: string;
  key?: string;
  takeoffTypeCount?: boolean;
  takeoffTypeLength?: boolean;
}

@Component({
  selector: 'mep-assembly-details',
  templateUrl: './assembly-details.component.html',
  styleUrls: ['./assembly-details.component.scss'],
  imports: [TranslocoDirective, FormsModule, ReactiveFormsModule, SharedLegacyUiModule, AssemblyDetailsGridComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class AssemblyDetailsComponent implements OnInit {
  @Output() validateAssembly = new EventEmitter<boolean>();
  @Output() changeAssemblyDetails = new EventEmitter<IAssemblyDetailsChange>();
  @Input() assemblyName: string;
  @Input() key: string;
  @Input() takeoffType: AssemblyType;
  @Input() takeOffTypeValidationError: string;
  @Input() hasItems: boolean;
  @Input() assemblyCategory: string;
  @Input() isDesignationInUse: boolean;

  @ViewChild(AssemblyDetailsGridComponent, { static: false }) public assemblyDetailsGrid: AssemblyDetailsGridComponent;
  assemblyDetailsForm: FormGroup;
  maxDescriptionLenght: number = 256;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    if (this.assemblyCategory === AssemblyCategory.Designation) {
      this.assemblyDetailsForm = this.formBuilder.group(
        {
          assemblyName: this.assemblyName,
          key: this.key,
          takeoffTypeCount: false,
          takeoffTypeLength: false,
        },
        { validators: this.takeoffTypeValidator.bind(this) }
      );

      this.setTakeoffTypeInputs(this.takeoffType);
    } else {
      this.assemblyDetailsForm = this.formBuilder.group({
        assemblyName: this.assemblyName,
      });
    }

    this.assemblyDetailsForm.valueChanges.subscribe((control) => {
      this.changeAssemblyDetails.emit(control);
    });
  }

  takeoffTypeValidator() {
    if (this.takeOffTypeValidationError) {
      return { takeoffTypeInvalid: { value: true, message: this.takeOffTypeValidationError } };
    }

    const isCount = this.assemblyDetailsForm?.get('takeoffTypeCount')?.value;
    const isLength = this.assemblyDetailsForm?.get('takeoffTypeLength')?.value;
    return isCount || isLength
      ? null
      : { takeoffTypeInvalid: { value: true, message: 'takeoffTypeIsRequiredMessage' } };
  }

  ngOnChanges(changes) {
    if (
      this.assemblyCategory === AssemblyCategory.Designation &&
      (changes.takeoffType?.previousValue !== changes.takeoffType?.currentValue ||
        changes.hasItems?.previousValue !== changes.hasItems?.currentValue)
    ) {
      if (!!changes.takeoffType?.currentValue) {
        //Remove any validation errors as takeoff type is valid
        this.assemblyDetailsForm?.get('takeoffTypeCount')?.setErrors(null);
        this.assemblyDetailsForm?.get('takeoffTypeLength')?.setErrors(null);
        this.setTakeoffTypeInputs(changes.takeoffType?.currentValue);
      }
    }
    if (changes.takeOffTypeValidationError?.previousValue !== changes.takeOffTypeValidationError?.currentValue) {
      this.assemblyDetailsForm?.markAsDirty();
      this.assemblyDetailsForm?.updateValueAndValidity();
    }
  }

  setTakeoffTypeInputs(takeoffType: AssemblyType) {
    if (takeoffType) {
      this.assemblyDetailsForm
        ?.get('takeoffTypeCount')
        ?.setValue(takeoffType === AssemblyType.Count || takeoffType === AssemblyType.LengthAndCount);
      this.assemblyDetailsForm
        ?.get('takeoffTypeLength')
        ?.setValue(takeoffType === AssemblyType.Length || takeoffType === AssemblyType.LengthAndCount);
    } else {
      this.assemblyDetailsForm?.get('takeoffTypeCount')?.setValue(true);
      this.assemblyDetailsForm?.get('takeoffTypeLength')?.setValue(false);
    }
  }

  onValidateAssembly(e) {
    this.validateAssembly.emit(e);
  }

  onChangeAssemblyName(assemblyName: string) {
    this.changeAssemblyDetails.emit({ assemblyName });
  }

  onChangeKey(key: string) {
    this.changeAssemblyDetails.emit({ key });
  }
}
