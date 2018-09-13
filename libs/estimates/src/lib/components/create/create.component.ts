import { ToastService } from '@hcworkspace/toast';
import { AppState } from '@hcworkspace/authenticate';
import * as fromActionReducer from '@hcworkspace/authenticate';
import { Component, OnInit } from '@angular/core';
//import { EstimatesFacade, Entity } from '../..'
import { Router } from '@angular/router';
import { EstimatesFacade } from '../../+state/estimates.facade';
import { Estimate } from '../../+state/estimates.reducer';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
 
  @Component({
  selector: 'mep-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  estimtateCreateFormValues: Estimate = {id: '', name: '',  estimateid: '', estimatatorname: '', 
  estimatatebegindate: new Date(), systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false, projectId: '', createdDate:new Date(), modifiedDate: new Date() };
  popupVisible = false;
  authState: Observable<fromActionReducer.AppState>;
  // TO DO, retrieve from service
  uoms: string[] = ['Imperial (feet, inches)', 'Metric (centimeters, meters)'];
  uomChoice= 'Imperial (feet, inches)';
  user: string;

  buttonOptionsCreate: any = {
    text: 'Create',
    useSubmitBehavior: true,
    width: '100%'
  };
  constructor(private estimateService: EstimatesFacade, private router: Router, private store: Store<fromActionReducer.AppState>,
  private toastService: ToastService) { }

  ngOnInit() {
    this.store.select('auth').subscribe(data=>{
      if(data){
      this.user = data.token.name;
      }
    });
    
  }
  valueChanged(event) {
    console.log('Radio Box Changed', event);
    }

  onFormSubmit($event) {
    this.popupVisible = false;
    this.estimateService.createEstimate(this.estimtateCreateFormValues);
    this.toastService.success('Estimate created');
    this.router.navigate(['estimates/view']);
     
    return false;
  }

  viewEstimates(){
    this.router.navigate(['/estimates/view']);
  }
}
