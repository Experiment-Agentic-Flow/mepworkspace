import { Component, Input, OnInit, Signal } from '@angular/core';
import { TakeoffHvacFeatureStateServiceInterface } from '../../application-services/state.service';
import { filter, map, startWith } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { FormArray, FormBuilder, FormControlStatus, FormGroup } from '@angular/forms';
import { FormlyFieldConfig } from '@ngx-formly/core';
import { FieldsService } from '../../services/fields.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../hvac-flags';

@Component({
  selector: 'mep-hvac-dimensions-tab',
  templateUrl: './hvac-dimensions-tab.component.html',
  styleUrls: ['./hvac-dimensions-tab.component.scss'],
  providers: [FieldsService]
})
export class HvacDimensionsTabComponent implements OnInit{
  @Input() isRequired = false;
  @Input() takeoffForm: FormGroup;
  
  dimensionsForm: FormGroup; 
  hasErrors$: Observable<boolean>;
  rows: FormArray;
  errors$: Observable<string[]>;

  dynamicFormfields: FormlyFieldConfig[];
  readonly isDynamicFormsEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_Hvac_Dynamic_Forms);
  
  constructor(
    private stateService: TakeoffHvacFeatureStateServiceInterface, 
    private formBuilder: FormBuilder, 
    private fieldsService: FieldsService,
    private featureFlagsApi: FeatureFlagsApi 
  ) { 
    this.dynamicFormfields = this.fieldsService.getFields();
  }

  ngOnInit(): void {
    this.dimensionsForm = this.formBuilder.group({
      row1: this.formBuilder.control(0),
      row2: this.formBuilder.control(0),
      row3: this.formBuilder.control(0),
      row4: this.formBuilder.control(0),
    });

    this.takeoffForm.setControl('dimensions', this.dimensionsForm);

    this.hasErrors$ = this.dimensionsForm.statusChanges.pipe(
      startWith('INVALID' as FormControlStatus),
      filter((status) => status !== 'PENDING'),
      map((status) => status === 'INVALID')
    );

    this.errors$ = this.hasErrors$.pipe(map(_ => this.getErrors()));
  }
   
  private getErrors() {
    const errorList = []
    Object.values(this.dimensionsForm.controls).forEach((control) => {
      if (control){
        if (control.errors){
          Object.values(control.errors).forEach((error) => {
            errorList.push(error);
          });
        }
      }
    });
    return errorList;
  }

}
