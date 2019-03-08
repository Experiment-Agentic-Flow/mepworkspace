import { ToastService } from '@hcworkspace/toast';
import { EstimatesFacade, AuthState, TextProperties, RestEstimateService } from '@hcworkspace/persist';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Estimate } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs/internal/Observable';
import { DxFormComponent, DxTextBoxComponent } from 'devextreme-angular';
import { takeWhile, withLatestFrom } from 'rxjs/operators';


@Component({
  selector: 'mep-newestimate',
  templateUrl: './newestimate.component.html',
  styleUrls: ['./newestimate.component.scss']
})
export class NewestimateComponent implements OnInit, OnDestroy {
  alive = true;
  @ViewChild(DxFormComponent) estimateForm: DxFormComponent;
  authState: Observable<AuthState>;
  user: string;
  // TO DO, retrieve from service
  uoms: string[] = ['US customary units (feet, inches)', 'Metric (centimeters, meters)'];
  uomChoice = 'US customary units (feet, inches)';
  estimates$ = this.estimateService.allEstimates$;
  estimateList: Estimate[];
  estimateIdIsUnique: false;
  newEstimate: Estimate = <any>{
    id: null, name: null, estimateid: null, estimatorName: null,
    dueDate: null, systemOfMeasurement: null, isDeleted: false, projectId: null
  };

  minDate = new Date(); // today!
  maxDate = new Date();

  @Input() estimtateEditValues: Estimate;
  @Output() saved: EventEmitter<boolean> = new EventEmitter();
  @Output() canceled: EventEmitter<boolean> = new EventEmitter();
  constructor(private estimateService: EstimatesFacade, private toastService: ToastService,
    private router: Router, private store: Store<{ auth: AuthState }>, private restestimateservice: RestEstimateService) {
    //devnote: neeeded so devextreme callback method can see the component properties
    this.validateCallBackEstimateIdNotTaken = this.validateCallBackEstimateIdNotTaken.bind(this);

  }

  buttonSaveOptions: any = {
    text: "Save",
    type: "default",
    useSubmitBehavior: true,
    width: '100%',
    elementAttr: { id: "btnSaveEstimate" }
  }

  ngOnInit() { 
    this.maxDate = this.addDays(this.maxDate,365);
    this.store.select('auth').subscribe(data => {
      if (data) {
        this.user = data.token.name;
      }
    });
    if (this.estimtateEditValues && this.estimtateEditValues.id) {// UPDATE
      this.newEstimate = this.estimtateEditValues;
    } else { //INSERT
      this.newEstimate.estimatorName = this.user;
    }

  }
  addDays (date, daysToAdd) {
    const _24HoursInMilliseconds = 86400000;
    return new Date(date.getTime() + daysToAdd * _24HoursInMilliseconds);
  };
  validateCallBackEstimateIdNotTaken(e) {
    e.isValid = true;
    this.estimateService.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.estimateService.allEstimates$))
      .subscribe(([isLoaded, allEstimates]) => {
        if (isLoaded) {

          const selectedJobIndex = allEstimates.findIndex(p => p.estimateid === e.value && p.id !== this.newEstimate.id);
          if ((selectedJobIndex !== -1) && (e.value !== null)) {
            e.isValid = false;
          }
          else e.isValid = true;
        }
      });
    return e.isValid
  }

  onFormSubmit() {
    // UPDATE
    if (this.newEstimate.id) {
      this.estimateService.editEstimate(this.newEstimate, this.newEstimate.id);
      this.toastService.success('Estimate updated');
      this.saved.emit(true);
    }
    // INSERT
    else {
      this.estimateService.createEstimate(this.newEstimate);
      this.toastService.success('Estimate created');
      this.saved.emit(true);
    }
  }


  onCancel() {
    if (!this.estimtateEditValues.id) {
      this.estimateForm.instance.resetValues();
      //devnote: reference: https://www.devexpress.com/Support/Center/Question/Details/T463756/dxform-how-to-reset-values-but-keep-defaults
      this.estimateForm.instance.option('formData.estimatorName', this.user);
    } else {
      //const isEstimateFormValid = this.estimateForm.instance.validate();
      //if (isEstimateFormValid.isValid) {

        //reset the values to what they are in persistence, i.e. form values prior to edit
        // this.estimateService.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.estimateService.allEstimates$))
        //   .subscribe(([isLoaded, allEstimates]) => {
        //     if (isLoaded) {
        //       const selectedEstimate = allEstimates.find(p => p.id === this.estimtateEditValues.id);
        //       if (selectedEstimate !== null) {
        //         this.newEstimate = selectedEstimate;
        //       }
        //     }
        //   });
        //can't do above per found relegated to go back to rest estimate endpoint here per persisted allEstimates$ will have incorrect value on multpile cancels
        //can convert this to emit to parent container
        this.restestimateservice.getEstimates().subscribe(x=>{
          const selectedEstimate = x.find(p => p.id === this.estimtateEditValues.id);
                 if (selectedEstimate !== null) {
                  this.newEstimate = selectedEstimate;
        }
      });
    }
    this.canceled.emit(true);
  }

  ngOnDestroy() {
    this.alive = false;
  }

}