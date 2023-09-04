import { Component, Input, OnInit } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { filter, map, startWith, takeUntil } from 'rxjs/operators';
import { Observable, Subject } from 'rxjs';
import { FormArray, FormBuilder, FormControl, FormControlStatus, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'mep-hvac-dimensions-tab',
  templateUrl: './hvac-dimensions-tab.component.html',
  styleUrls: ['./hvac-dimensions-tab.component.scss'],
})
export class HvacDimensionsTabComponent implements OnInit{
  @Input() isRequired = false;
  @Input() takeoffForm: FormGroup;
  
  dimensionsForm: FormGroup; 
  hasErrors$: Observable<boolean>;
  rows: FormArray;
  errors$: Observable<string[]>;

  private unsubscribe = new Subject<void>();

  isDynamicFormsEnabled$: Observable<boolean>;

  constructor(private stateService: StateService, private formBuilder: FormBuilder ) { 
    this.isDynamicFormsEnabled$ = this.stateService.featureHvacDynamicForms$;
  }
  ngOnInit(): void {
    this.dimensionsForm = this.formBuilder.group({
      row1: this.formBuilder.control(0,Validators.required),
      row2: this.formBuilder.control(0,Validators.required),
      row3: this.formBuilder.control(0,Validators.required),
      row4: this.formBuilder.control(0,Validators.required),
    });

    this.takeoffForm.addControl('dimensions', this.dimensionsForm);

    this.hasErrors$ = this.dimensionsForm.statusChanges.pipe(
      startWith('INVALID' as FormControlStatus),
      filter((status) => status !== 'PENDING'),
      map((status) => status === 'INVALID')
    );

    this.errors$ = this.hasErrors$.pipe(map(_ => this.getErrors()));
  }
   
  getErrors() {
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
