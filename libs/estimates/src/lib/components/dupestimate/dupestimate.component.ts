import { Component, OnInit, Output, EventEmitter, ViewChild, Input, OnDestroy } from '@angular/core';
import { DuplicateEstimateViewModel, EstimatesFacade, Estimate } from '@hcworkspace/persist';
import { DxFormComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { takeWhile } from 'rxjs/operators';
import { watch } from 'rxjs-watcher';
@Component({
  selector: 'mep-dupestimate',
  templateUrl: './dupestimate.component.html',
  styleUrls: ['./dupestimate.component.scss']
})
export class DupestimateComponent implements OnInit, OnDestroy {
  alive = true;
  estimates: Estimate[];
  @ViewChild(DxFormComponent, { static: true }) duplicateForm: DxFormComponent;
  @ViewChild("nameTextBox", { static: true }) nameTextBoxInstance: DxSelectBoxComponent;
  @Input() model: DuplicateEstimateViewModel;
  @Output() duplicateComplete: EventEmitter<DuplicateEstimateViewModel> = new EventEmitter();

  constructor(private estimateFacade: EstimatesFacade) {
    this.validateCallBackEstimateNameNotTaken = this.validateCallBackEstimateNameNotTaken.bind(this);
    this.validateCallBackEstimateIdNotTaken = this.validateCallBackEstimateIdNotTaken.bind(this);
  }

  ngOnInit() {
    this.estimateFacade.allEstimates$.pipe(
      takeWhile(() => this.alive)
    ).subscribe(data => {
      this.estimates = data;
    });

    this.spyDuplicateEstimatePopupVisible();
  }

  onFormSubmit(e) {
    e.preventDefault();
    if (this.duplicateForm.instance.validate().isValid) {
      const copy = { ...this.model };
      copy.duplicate = true;
      this.duplicateForm.instance.resetValues();
      this.duplicateComplete.emit(copy);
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
    const copy = { ...this.model };
    copy.duplicate = false;
    this.duplicateForm.instance.resetValues();
    this.duplicateComplete.emit(copy);
  }

  spyDuplicateEstimatePopupVisible() {
    this.estimateFacade.estimateDuplicatePopupVisibleStatus$.pipe(
    watch('Duplicate Estimate Popup Visible', 500),
    takeWhile(() => this.alive)
  ).subscribe(duplicateEstimatePopupVisible => {
    if (duplicateEstimatePopupVisible) {
      setTimeout(() => {
        this.nameTextBoxInstance.instance.focus();
      }, 1000);
    }
  })
}

  ngOnDestroy() {
    this.alive = false;
  }
}
