
import { UserState } from '@hcworkspace/authenticate';
//import { UserAction } from'@hcworkspace/authenticate';
import { Component, OnInit } from '@angular/core';
import { EstimateCreateModel } from './create.model';
import { Observable } from 'rxjs/internal/Observable';
import { reducers, AppState } from '@hcworkspace/authenticate';
import * as fromCredentialActions from '@hcworkspace/authenticate';
import * as fromActionReducer from '@hcworkspace/authenticate';
import {JobsFacade} from '../+state/jobs.facade'
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';

//import { Entity } from'../+state/jobs.reducer';
@Component({
  selector: 'mep-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
 
  estimtateCreateFormValues: EstimateCreateModel = {id: '', name: '',  estimateid: '', estimatatorname: '', 
  estimatatebegindate: new Date(), systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false, projectId: '', createdDate:new Date(), modifiedDate: new Date() };
  popupVisible = false;
  //authState: Observable<fromActionReducer.UserState>;
  // TO DO, retrieve from service
  uoms: string[] = ['Imperial (feet, inches)', 'Metric (centimeters, meters)'];
  uomChoice= 'Imperial (feet, inches)';
  user: string;
  //public jobEnt: EstimateCreateModel[];
  buttonOptionsCreate: any = {
    text: 'Create',
    useSubmitBehavior: true,
    width: '100%'
  };

  buttonOptionsCancel: any = {
    text: 'Cancel',
    useSubmitBehavior: false,
    width: '50%'
  };
  constructor( private store: Store<AppState>, private jobService: JobsFacade, private router: Router) {
  // this.store.select('auth').map(data=>{
  //   const myToken = data.token;
  //   this.user = myToken.name
  // });
  //this.jobEnt = null;
  
//   this.store.select('auth').subscribe(data=> {
//    const isAuthentic = data.authenticated;
//    const myToken = data.token;
//    this.user = myToken.name
//  }); 

}



  ngOnInit() {
    // this.authState = this.store.select('auth');
    //  this.store.select('auth').subscribe(data=> {
    //   const isAuthentic = data.authenticated;
    //   const myToken = data.token;
    //   this.user = myToken.name
    // })
  }

  valueChanged(event) {
    console.log('Radio Box Changed', event);
   // this.uomChoice = event.
    }

  onFormSubmit($event) {
    this.popupVisible = false;
    this.estimtateCreateFormValues.estimatatorname = this.user;
    this.estimtateCreateFormValues.isDeleted = false;
     const jobEntModel = this.estimtateCreateFormValues;
     //this.jobEnt.push(jobEntModel);

    this.jobService.loadSingle(jobEntModel);
    this.router.navigate(['/estimate/view']);
    return false;
    //this.router.navigate(['/view']);
    //this.router.navigate(['/estimate/view']);
    //this.router.navigate(['/byeworld']);
    
  }

  gosomewhere(){
    this.popupVisible = false;
    this.router.navigate(['/estimate/view']);
  }

  // onCreateEstimateClick(){
  //   this.popupVisible = true;
  // }
}
