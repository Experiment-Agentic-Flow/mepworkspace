import { Component, OnInit, Output, EventEmitter, ViewChild, Input, OnDestroy } from '@angular/core';
import { DuplicateEstimateViewModel, EstimatesFacade } from '@hcworkspace/persist';
import { DxFormComponent } from 'devextreme-angular';
import { takeWhile, withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'mep-dupestimate',
  templateUrl: './dupestimate.component.html',
  styleUrls: ['./dupestimate.component.scss']
})
export class DupestimateComponent implements OnInit, OnDestroy {
  alive = true;
  estimates$ = this.estimateFacade.allEstimates$;
  @ViewChild(DxFormComponent) duplicateForm: DxFormComponent;

  @Input() model: DuplicateEstimateViewModel;
  @Output() duplcateComplete: EventEmitter<DuplicateEstimateViewModel> = new EventEmitter();

  constructor(private estimateFacade: EstimatesFacade) { 
    this.validateCallBackEstimateNameNotTaken = this.validateCallBackEstimateNameNotTaken.bind(this);
    this.validateCallBackEstimateIdNotTaken = this.validateCallBackEstimateIdNotTaken.bind(this);
  }

  ngOnInit() {
  }

  onFormSubmit(e) {
    e.preventDefault();
    if (this.duplicateForm.instance.validate().isValid){
      const copy = {...this.model};
      copy.duplicate = true;
      this.duplicateForm.instance.resetValues();
      this.duplcateComplete.emit(copy);
    }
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
            p => p.name.toLowerCase().trim() === e.value.toLowerCase().trim() //&& p.id !== this.model.originalId
          );
          if (selectedJobIndex !== -1 && e.value !== null) {
            e.isValid = false;
          } else e.isValid = true;
        }
      });
    return e.isValid;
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
            p => p.estimateid === e.value //&& p.id !== this.model.originalId
          );
          if (selectedJobIndex !== -1 && e.value !== null) {
            e.isValid = false;
          } else e.isValid = true;
        }
      });
    return e.isValid;
  }

  onCancel() {
    const copy = {...this.model};
    copy.duplicate = false;
    this.duplicateForm.instance.resetValues();
    this.duplcateComplete.emit(copy);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
