import { ToastService } from '@hcworkspace/toast';
import { EstimatesFacade } from '../../+state/estimates.facade';
import { Component, OnInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { Estimate } from '../../+state/estimates.reducer';
import { Store } from '@ngrx/store';
import * as fromActionReducer from '@hcworkspace/authenticate';
import { Observable } from 'rxjs/internal/Observable';

@Component({
  selector: 'mep-newestimate',
  templateUrl: './newestimate.component.html',
  styleUrls: ['./newestimate.component.scss']
})
export class NewestimateComponent implements OnInit {
  estimtateCreateFormValues: Estimate;
  authState: Observable<fromActionReducer.AppState>;
  user: string;
  // TO DO, retrieve from service
  uoms: string[] = ['Imperial (feet, inches)', 'Metric (centimeters, meters)'];
  uomChoice = 'Imperial (feet, inches)';
  estimates$ = this.estimateService.allEstimates$;
  @Input() estimate: Estimate;
  constructor(private estimateService: EstimatesFacade, private toastService: ToastService,
    private router: Router, private store: Store<fromActionReducer.AppState>) {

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
    this.estimtateCreateFormValues = this.estimate;
  }

  onFormSubmit() {
    this.estimtateCreateFormValues.estimatorName = this.user;
    if (this.estimtateCreateFormValues.id === null) {
      this.estimateService.createEstimate(this.estimtateCreateFormValues);
      this.toastService.success('Estimate created');
      this.router.navigate(['estimates/view']);
      return false;
    }
    else {
      this.estimateService.editEstimate(this.estimtateCreateFormValues, this.estimtateCreateFormValues.id);
      this.toastService.success('Estimate updated');
      return false;

    }

  }
}
