import { Component, OnInit, Output, EventEmitter, ViewChild, Input, OnDestroy } from '@angular/core';
import { DuplicateEstimateViewModel, EstimatesFacade, Estimate } from '@hcworkspace/persist';
import { DxFormComponent } from 'devextreme-angular';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-dupestimate',
  templateUrl: './dupestimate.component.html',
  styleUrls: ['./dupestimate.component.scss']
})
export class DupestimateComponent implements OnInit, OnDestroy {
  alive = true;
  estimates: Estimate[];
  @ViewChild(DxFormComponent, { static: true }) duplicateForm: DxFormComponent;

  @Input() model: DuplicateEstimateViewModel;
  @Output() duplcateComplete: EventEmitter<DuplicateEstimateViewModel> = new EventEmitter();

  constructor(private estimateFacade: EstimatesFacade) { 
    this.validateCallBackEstimateNameNotTaken = this.validateCallBackEstimateNameNotTaken.bind(this);
    this.validateCallBackEstimateIdNotTaken = this.validateCallBackEstimateIdNotTaken.bind(this);
  }

  ngOnInit() {
    this.estimateFacade.allEstimates$.pipe(
      takeWhile( () => this.alive )
    ).subscribe(data => {
      this.estimates = data;
    });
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
    const selectedJobIndex = this.estimates.findIndex(
      p => p.name.toLowerCase().trim() === e.value.toLowerCase().trim() 
    );
    if (selectedJobIndex !== -1 && e.value !== null) {
      e.isValid = false;
    } 
    return e.isValid;
  }
  
  validateCallBackEstimateIdNotTaken(e) {
    e.isValid = true;
    const selectedJobIndex = this.estimates.findIndex(
      p => p.estimateid === e.value 
    );
    if (selectedJobIndex !== -1 && e.value !== null) {
      e.isValid = false;
    }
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
