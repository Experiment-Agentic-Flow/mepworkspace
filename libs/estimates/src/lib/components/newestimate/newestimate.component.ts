import { ToastService } from '@hcworkspace/toast';
import { EstimatesFacade, AuthState, TextProperties } from '@hcworkspace/persist';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { Estimate } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs/internal/Observable';
import { DxFormComponent, DxTextBoxComponent } from 'devextreme-angular';


@Component({
  selector: 'mep-newestimate',
  templateUrl: './newestimate.component.html',
  styleUrls: ['./newestimate.component.scss']
})
export class NewestimateComponent implements OnInit {
  @ViewChild(DxFormComponent) estimateForm: DxFormComponent;
  authState: Observable<AuthState>;
  user: string;
  // TO DO, retrieve from service
  uoms: string[] = ['Imperial (feet, inches)', 'Metric (centimeters, meters)'];
  uomChoice = 'Imperial (feet, inches)';
  estimates$ = this.estimateService.allEstimates$;
  estimateList: Estimate[];
  estimateIdIsUnique: false;
  newEstimate: Estimate = <any>{
    id: null, name: null, estimateid: null, estimatorName: null,
    dueDate: null, systemOfMeasurement: null, isDeleted: false, projectId: null
  };
  minDate = new Date(2017, 1, 1, 8);
  maxDate = new Date(2020, 1, 1, 8);
  currentDate = null;
  @Input() estimtateEditValues: Estimate;
  @Output() saved: EventEmitter<boolean> = new EventEmitter();
  @Output() canceled: EventEmitter<boolean> = new EventEmitter();
  constructor(private estimateService: EstimatesFacade, private toastService: ToastService,
    private router: Router, private store: Store<{ auth: AuthState }>) {
    //devnote: neeeded so devextreme callback method can see the component properties
    this.validateCallBackEstimateIdNotTaken = this.validateCallBackEstimateIdNotTaken.bind(this);

  }

  buttonOptionsCreate: any = {
    text: 'Save',
    type: 'default',
    useSubmitBehavior: true,
    width: '100%',
    elementAttr: { id: "btnSave" }
  };

  ngOnInit() {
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

  validateCallBackEstimateIdNotTaken(e) {
    e.isValid = true;
    this.estimates$.subscribe(loaded => {

      //devnote..when we edit an estimate, we don't care if they're using same estimateid
      //only newly created estimates can't use an estimateid that is non-unique to the client
      //editing an estimate infers you can't change the existing estimateid to one already used by the singed in client
      //but the edited estimate can, of course, continue to use it's own uniquely assinged (upon create time) estimateid
      if (loaded) {

        const selectedJobIndex = loaded.findIndex(p => p.estimateid === e.value && p.id !== this.newEstimate.id);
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
      this.estimateForm.instance.resetValues();
      this.saved.emit(true);
    }
    // INSERT
    else {
      this.estimateService.createEstimate(this.newEstimate);
      this.toastService.success('Estimate created');
      this.estimateForm.instance.resetValues();
      this.saved.emit(true);
    }
  }


  onCancel() {
    if (!this.estimtateEditValues.id) {
      this.estimateForm.instance.resetValues();
      //devnote: reference: https://www.devexpress.com/Support/Center/Question/Details/T463756/dxform-how-to-reset-values-but-keep-defaults
      this.estimateForm.instance.option('formData.estimatorName', this.user);
    }
    this.canceled.emit(true);
  }
}
