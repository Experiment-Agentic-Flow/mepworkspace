import { ToastService } from '@hcworkspace/toast';
import { EstimatesFacade } from '../../+state/estimates.facade';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { Estimate } from '../../+state/estimates.reducer';
import { Store } from '@ngrx/store';
import * as fromActionReducer from '@hcworkspace/authenticate';
import { Observable } from 'rxjs/internal/Observable';
import { DxFormComponent } from 'devextreme-angular';


@Component({
  selector: 'mep-newestimate',
  templateUrl: './newestimate.component.html',
  styleUrls: ['./newestimate.component.scss']
})
export class NewestimateComponent implements OnInit {
  @ViewChild(DxFormComponent) estimateForm: DxFormComponent;
  authState: Observable<fromActionReducer.AppState>;
  user: string;
  // TO DO, retrieve from service
  uoms: string[] = ['Imperial (feet, inches)', 'Metric (centimeters, meters)'];
  uomChoice = 'Imperial (feet, inches)';
  estimates$ = this.estimateService.allEstimates$;
  estimateList: Estimate[];
  estimateIdIsUnique: false;
  newEstimate: Estimate = {
    id: null, name: null, estimateid: null, estimatorName: null,
    dueDate: new Date(), systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false, projectId: null, createdDate: new Date(), modifiedDate: new Date(), deletedDate: new Date()
  };
  minDate = new Date(2017, 1, 1, 8);
  maxDate = new Date(2020, 1, 1, 8);
  currentDate = null;
  @Input() estimtateEditValues: Estimate;
  @Output() saved: EventEmitter<boolean> = new EventEmitter();
  constructor(private estimateService: EstimatesFacade, private toastService: ToastService,
    private router: Router, private store: Store<fromActionReducer.AppState>) {

    //devnote: neeeded so devextreme callback method can see the component properties  
    this.validateCallBackEstimateIdNotTaken = this.validateCallBackEstimateIdNotTaken.bind(this);

  }

  buttonOptionsCreate: any = {
    text: 'Save',
    useSubmitBehavior: true,
    width: '100%'
  };

  ngOnInit() {
    this.store.select('auth').subscribe(data => {
      if (data) {
        this.user = data.token.name;
      }
    });

    if (this.estimtateEditValues !== null) {
      this.newEstimate = this.estimtateEditValues;
    } else {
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
    this.newEstimate.estimatorName = this.user;
    if (this.newEstimate.id === null) {
      this.estimateService.createEstimate(this.newEstimate);
      this.saved.emit(true);
      this.toastService.success('Estimate created');
      this.router.navigate(['estimates/view']);
      this.estimateForm.instance.resetValues();
      this.router.navigate(['drawings']);
    }
    else {
      this.estimateService.editEstimate(this.newEstimate, this.newEstimate.id);
      this.toastService.success('Estimate updated');
      this.saved.emit(true);
      this.estimateForm.instance.resetValues();
      this.router.navigate(['drawings']);

    }

  }
}
