import { ToastService } from '@hcworkspace/toast';
import { element } from 'protractor';
import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { EstimatesFacade } from '../../+state/estimates.facade';
import { Subscription, Observable } from 'rxjs';
import { AppState } from '@hcworkspace/authenticate';
import * as fromActionReducer from '@hcworkspace/authenticate';
import { Store } from '@ngrx/store';
import * as fromStoreReducer from '../../+state/estimates.reducer';
import { Estimate } from '../../+state/estimates.reducer';
import { ManageEstimate } from './manage-estimate.model';
import { Router } from '@angular/router';
import { DxTileViewModule, DxTileViewComponent } from 'devextreme-angular';
 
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
  deleted: boolean;
  @ViewChild(DxTileViewComponent) tileView: DxTileViewComponent;
  // estimtateDeleteFormValues: Estimate = {id: '', name: '',  estimateid: '', estimatatorname: '', 
  // estimatatebegindate: new Date(), systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false, projectId: '', createdDate:new Date(), modifiedDate: new Date() };
  estimtateManageFormValues: ManageEstimate = { manageAction: 'View Drawings' };
  manageEstimateOptions: string[] = ['View Drawings', 'Copy Estimate', 'Delete Estimate',];
  constructor(private estimateService: EstimatesFacade, private store: Store<fromActionReducer.AppState>,
    private storeEstimate: Store<fromStoreReducer.EstimatesState>, private router: Router, private toastService: ToastService) {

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
    this.deleted = false;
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
    this.popupVisible = false;
    const formVals = this.estimtateManageFormValues;

    if (formVals.manageAction === 'Delete Estimate') {
      //call facade to dispatch etimate action for deleting a record
      //use this.estSelId value for estimate.id to send to delete payload

      this.onDelete(this.selectedIndex, this.estSelId);
      this.deleted = true;
      this.toastService.success('Estimate Deleted');
      this.tileView.instance.repaint();
      this.router.navigate(['estimates/view']);
    }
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

  onDelete(selectedIndex, estSelId) {
    this.estimateService.deleteEstimate(selectedIndex, estSelId);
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
