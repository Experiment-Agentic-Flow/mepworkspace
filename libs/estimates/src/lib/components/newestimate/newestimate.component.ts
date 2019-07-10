
import { EstimatesFacade, AuthState, MeasurementSystem, EstimateViewModel, LaborUnits } from '@hcworkspace/persist';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { DxFormComponent } from 'devextreme-angular';
import { takeWhile, withLatestFrom } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';

@Component({
  selector: 'mep-newestimate',
  templateUrl: './newestimate.component.html',
  styleUrls: ['./newestimate.component.scss']
})
export class NewestimateComponent implements OnInit, OnDestroy {
  alive = true;
  @ViewChild(DxFormComponent) estimateForm: DxFormComponent;
  authState: Observable<AuthState>;

  estimateIdIsUnique: false;
  estimateViewModelClone: EstimateViewModel;

  minDate = new Date(); // today!
  maxDate = new Date();

  laborUnits: LaborUnits[] = [...Object.values(LaborUnits)];
  uoms: string[]  = [...Object.values(MeasurementSystem)];
  estimates$ = this.estimateFacade.allEstimates$;
  buttonText: string;
  @Input() estimateViewModel: EstimateViewModel;
  @Output() saved: EventEmitter<boolean> = new EventEmitter();
  @Output() canceled: EventEmitter<boolean> = new EventEmitter();

  constructor(private estimateFacade: EstimatesFacade, private logsFacade: LogsFacade) {
    //devnote: neeeded so devextreme callback method can see the component properties
    this.validateCallBackEstimateIdNotTaken = this.validateCallBackEstimateIdNotTaken.bind(this);
    this.validateCallBackEstimateNameNotTaken = this.validateCallBackEstimateNameNotTaken.bind(this);
  }

  ngOnInit() {
    this.maxDate = this.addDays(this.maxDate, 365);
    this.estimateViewModelClone = { ...this.estimateViewModel };
    this.estimateViewModelClone.id ? this.buttonText = "Edit estimate": this.buttonText = "Create estimate";    
  }

  addDays(date, daysToAdd) {
    const _24HoursInMilliseconds = 86400000;
    return new Date(date.getTime() + daysToAdd * _24HoursInMilliseconds);
  }

  validateCallBackEstimateIdNotTaken(e) {
    e.isValid = true;
    this.estimateFacade.loaded$
      .pipe(
        takeWhile(() => this.alive),
        withLatestFrom(this.estimateFacade.allEstimates$)
      )
      .subscribe(([isLoaded, allEstimates]) => {
        if (isLoaded) {
          const selectedJobIndex = allEstimates.findIndex(
            p => p.estimateid === e.value && p.id !== this.estimateViewModel.id
          );
          if (selectedJobIndex !== -1 && e.value !== null) {
            e.isValid = false;
          } else e.isValid = true;
        }
      });
    return e.isValid;
  }

  validateCallBackEstimateNameNotTaken(e) {
    e.isValid = true;
    this.estimateFacade.loaded$
      .pipe(
        takeWhile(() => this.alive),
        withLatestFrom(this.estimateFacade.allEstimates$)
      )
      .subscribe(([isLoaded, allEstimates]) => {
        if (isLoaded) {
          const selectedJobIndex = allEstimates.findIndex(
            p => p.name.toLowerCase().trim() === e.value.toLowerCase().trim() && p.id !== this.estimateViewModel.id
          );
          if (selectedJobIndex !== -1 && e.value !== null) {
            e.isValid = false;
          } else e.isValid = true;
        }
      });
    return e.isValid;
  }

  onFormSubmit(e) {

    e.preventDefault();
    if (this.estimateForm.instance.validate().isValid){
      // UPDATE
      if (this.estimateViewModel.id) {
        this.estimateFacade.editEstimate(this.estimateViewModel);
        this.logsFacade.saveLog('Estimate updated', 'success');
      }
      // INSERT
      else {
        this.estimateFacade.createEstimate(this.estimateViewModel);
        this.logsFacade.saveLog('Estimate created', 'success');
      }
      this.saved.emit(true);
    }

  }

  onCancel() {
    this.estimateForm.instance.resetValues();
    this.canceled.emit(true);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
