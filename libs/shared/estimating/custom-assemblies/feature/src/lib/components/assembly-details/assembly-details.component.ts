import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AssemblyDetailsGridComponent } from '../assembly-details-grid/assembly-details-grid.component';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@ngneat/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { CommonModule } from '@angular/common';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyCategory } from '@hcworkspace/shared/estimating/custom-assemblies/model';

@Component({
    selector: 'mep-assembly-details',
    templateUrl: './assembly-details.component.html',
    styleUrls: ['./assembly-details.component.scss'],
    imports: [
        TranslocoDirective,
        FormsModule,
        CommonModule,
        ReactiveFormsModule,
        SharedLegacyUiModule,
        AssemblyDetailsGridComponent,
    ],
    providers: [
        {
            provide: TRANSLOCO_SCOPE,
            useFactory: featureScopeFactory,
            multi: true,
        }
    ]
})
export class AssemblyDetailsComponent implements OnInit {
  @Output() validateAssembly = new EventEmitter<boolean>();
  @Output() changeAssemblyDetails = new EventEmitter<string>();
  @Input() assemblyName: string;
  @Input() takeoffType: AssemblyType;
  @Input() hasItems: boolean;
  @Input() assemblyCategory: string;

  @ViewChild(AssemblyDetailsGridComponent, { static: false }) public assemblyDetailsGrid: AssemblyDetailsGridComponent;
  assemblyDetailsForm: FormGroup;
  maxDescriptionLenght: number = 256;

  constructor(private formBuilder: FormBuilder) { }

  ngOnInit() {
    if (this.assemblyCategory === AssemblyCategory.Designation) {
      this.assemblyDetailsForm = this.formBuilder.group({
        assemblyName: this.assemblyName,
        takeoffTypeCount: false,
        takeoffTypeLength: false, 
      }, { validators: this.takeoffTypeValidator.bind(this)});

      this.setTakeoffTypeInputs(this.takeoffType);
    }else{
      this.assemblyDetailsForm = this.formBuilder.group({
        assemblyName: this.assemblyName,
      });
    }
   
    this.assemblyDetailsForm.valueChanges.subscribe(control => {
      this.changeAssemblyDetails.emit(control);
    });
  }

  takeoffTypeValidator() {
    const isCount = this.assemblyDetailsForm?.get('takeoffTypeCount')?.value;
    const isLength = this.assemblyDetailsForm?.get('takeoffTypeLength')?.value;

    return isCount || isLength ? null : { takeoffTypeInvalid: true };

  }

  ngOnChanges(changes) {
     if (this.assemblyCategory === AssemblyCategory.Designation && (changes.takeoffType?.previousValue !== changes.takeoffType?.currentValue
      ||changes.hasItems?.previousValue !== changes.hasItems?.currentValue)) {
      if (!!changes.takeoffType?.currentValue) {
        //Remove any validation errors as takeoff type is valid
        this.assemblyDetailsForm?.get('takeoffTypeCount')?.setErrors(null);
        this.assemblyDetailsForm?.get('takeoffTypeLength')?.setErrors(null);
        this.setTakeoffTypeInputs(changes.takeoffType?.currentValue);
      }
     // 
    }
  }

  setTakeoffTypeInputs(takeoffType: AssemblyType) {
    if (takeoffType) {
      this.assemblyDetailsForm?.get('takeoffTypeCount')?.setValue(takeoffType === AssemblyType.Count || takeoffType === AssemblyType.LengthAndCount);
      this.assemblyDetailsForm?.get('takeoffTypeLength')?.setValue(takeoffType === AssemblyType.Length || takeoffType === AssemblyType.LengthAndCount);
    } else {
      this.assemblyDetailsForm?.get('takeoffTypeCount')?.setValue(true);
      this.assemblyDetailsForm?.get('takeoffTypeLength')?.setValue(false);
    }
  }

  onValidateAssembly(e) {
    this.validateAssembly.emit(e);
  }

  onChangeAssemblyName(assemblyName: string) {
    this.changeAssemblyDetails.emit(assemblyName);
  }
}
