
import { EstimatesFacade, AuthState, MeasurementSystem, EstimateViewModel, LaborUnits, Estimate } from '@hcworkspace/persist';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { DxFormComponent, DxSelectBoxComponent } from 'devextreme-angular';
import { takeWhile, withLatestFrom } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { watch } from 'rxjs-watcher';
@Component({
  selector: 'mep-newestimate',
  templateUrl: './newestimate.component.html',
  styleUrls: ['./newestimate.component.scss']
})
export class NewestimateComponent implements OnInit, OnDestroy {
  alive = true;
  @ViewChild(DxFormComponent, { static: true }) estimateForm: DxFormComponent;
  @ViewChild("nameTextBox", { static: true }) nameTextBoxInstance: DxSelectBoxComponent;
 
  authState: Observable<AuthState>;

  estimateIdIsUnique: false;
  estimateViewModelClone: EstimateViewModel;

  minDate = new Date(); // today!
  maxDate = new Date();

  laborUnits: LaborUnits[] = [...Object.values(LaborUnits)];
  uoms: string[] = [...Object.values(MeasurementSystem)];
  estimates: Estimate[];
  // estimates$ = this.estimateFacade.allEstimates$;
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
    this.estimateViewModelClone.id ? this.buttonText = "Save estimate" : this.buttonText = "Create estimate";

    this.estimateFacade.allEstimates$.pipe(
      takeWhile(() => this.alive)
    ).subscribe(data => {
      this.estimates = data;
    });
    this.spyCreateEstimatePopupVisible();
    this.spyEditEstimatePopupVisible();
  }

  addDays(date, daysToAdd) {
    const _24HoursInMilliseconds = 86400000;
    return new Date(date.getTime() + daysToAdd * _24HoursInMilliseconds);
  }

  validateCallBackEstimateIdNotTaken(e) {
    e.isValid = true;
    const selectedJobIndex = this.estimates.findIndex(
      p => p.estimateid === e.value && p.id !== this.estimateViewModel.id
    );
    if (selectedJobIndex !== -1 && e.value !== null) {
      e.isValid = false;
    }
    return e.isValid;
  }

  validateCallBackEstimateNameNotTaken(e) {
    e.isValid = true;
    const selectedJobIndex = this.estimates.findIndex(
      p => p.name.toLowerCase().trim() === e.value.toLowerCase().trim() && p.id !== this.estimateViewModel.id
    );
    if (selectedJobIndex !== -1 && e.value !== null) {
      e.isValid = false;
    }
    return e.isValid;
  }

  onFormSubmit(e) {

    const result = this.estimateForm.instance.validate().isValid;
    // UPDATE
    if (result) {
      if (this.estimateViewModel.id) {
        this.estimateFacade.editEstimate(this.estimateViewModel);
        this.logsFacade.saveLog('Estimate updated', 'success');
      }
      // INSERT
      else {
        //devnote: keep this console log as we're using it to determine why
        //multiple estimates can sometimes get created on a single create estimate
        console.log("Form Submit New Estimate created temp log:" + this.estimateViewModel.name);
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

  spyCreateEstimatePopupVisible() {
    this.estimateFacade.estimateCreatePopupVisibleStatus$.pipe(
      watch('Create Estimate Popup Visible', 500),
      takeWhile(() => this.alive)
    ).subscribe(searchPopupVisible => {
      if (searchPopupVisible) {
        setTimeout(() => {
          this.nameTextBoxInstance.instance.focus();
        }, 1000);
      }
    })
  }

  spyEditEstimatePopupVisible() {
    this.estimateFacade.estimateEditPopupVisibleStatus$.pipe(
      watch('Edit Estimate Popup Visible', 500),
      takeWhile(() => this.alive)
    ).subscribe(searchPopupVisible => {
      if (searchPopupVisible) {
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
