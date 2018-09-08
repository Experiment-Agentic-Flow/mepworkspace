import { element } from 'protractor';

import { Component, OnInit, OnDestroy } from '@angular/core';
import { EstimatesFacade } from '../../+state/estimates.facade';
import { Subscription, Observable } from 'rxjs';
import { AppState } from '@hcworkspace/authenticate';
import * as fromActionReducer from '@hcworkspace/authenticate';
import { Store } from '@ngrx/store';
import * as fromStoreReducer from '../../+state/estimates.reducer';
import { Estimate } from '../../+state/estimates.reducer';
import { ManageEstimate } from './manage-estimate.model';

@Component({
  selector: 'mep-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit, OnDestroy {
  estSelId: string;
  estSelName: string;
  popupVisible = false;
  estimates$ = this.estimateService.allEstimates$;
  estimatesLoaded$ = this.estimateService.loaded$;
  selectedEstimates$ = this.estimateService.selectedEstimates$;
  loadedSubscription: Subscription;
  selectedSubscription: Subscription;
  authState: Observable<fromActionReducer.AppState>;
  estimateState: Observable<fromActionReducer.AppState>;
  selectedEstimate: Estimate;
  selectedIndex: number;
  // estimtateDeleteFormValues: Estimate = {id: '', name: '',  estimateid: '', estimatatorname: '', 
  // estimatatebegindate: new Date(), systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false, projectId: '', createdDate:new Date(), modifiedDate: new Date() };
  estimtateManageFormValues: ManageEstimate = { manageAction: 'View Drawings' };
  manageEstimateOptions: string[] = ['View Drawings', 'Copy Estimate', 'Delete Estimate',];
  constructor(private estimateService: EstimatesFacade, private store: Store<fromActionReducer.AppState>,
    private storeEstimate: Store<fromStoreReducer.EstimatesState>) {

  }
  buttonOptionsManageEstimate: any = {
    text: 'Submit',
    useSubmitBehavior: true,
    width: '50%',
    type: 'success'
  };


  ngOnInit() {
    this.estimateState = this.store.select('estimates');
    //so we don't overwrite or loaded estimates
    this.loadedSubscription = this.estimatesLoaded$.subscribe(loaded => {
      console.log("this.estimatesLoaded$:" + loaded)
    });
  }

  selectEstimate(e) {

    // to do: add to usersettings in Mongo to keep active Estimate tracked; estimate.id
    this.selectedSubscription = this.estimates$.subscribe(loaded => {
      console.log("this.estimatesLoaded$:" + loaded)
      if (loaded) {
        this.selectedEstimate = loaded[e.itemIndex];
        this.selectedIndex = e.itemIndex;
        // dispatch action via facade to set the estimate selectedId
        this.estimateService.selectEstimate(this.selectedEstimate.id);
        this.estSelId = this.selectedEstimate.id; 
        this.estSelName = this.selectedEstimate.name;
      }
    });

    this.popupVisible = true;
  }

  onFormSubmit(e) {
    const formVals = this.estimtateManageFormValues;
    if (formVals.manageAction === 'Delete Estimate')
      // TODO: call facade to dispatch etimate action for deleting a record
      //use this.estSelId value for estimate.id to send to delete payload
      //on success/failure send dxnotify message to UI
      alert("The Delete Estimate Radio Button was selected.");
    else if (formVals.manageAction === 'Copy Estimate') {
      //TODO: wire this but we need drawing library turned up in this to happen
      //on success/failure send dxnotify message to UI
      alert("The Copy Estimate Radio Button was selected.");
    }
    else {
      //TODO: wire this but we need drawing library turned up in this to happen
      //we will likely router.navigate to dedicated drawings page here
      alert("The View Drawings Radio Button was selected.");
    }
  }



  ngOnDestroy(): void {
    if (this.loadedSubscription) {
      this.loadedSubscription.unsubscribe();
    }
    if (this.selectedSubscription) {
      this.selectedSubscription.unsubscribe();
    }
  }

}
