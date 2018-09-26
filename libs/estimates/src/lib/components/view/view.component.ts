import { ToastService } from '@hcworkspace/toast';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { EstimatesFacade } from '../../+state/estimates.facade';
import { Subscription, Observable } from 'rxjs';
import * as fromActionReducer from '@hcworkspace/authenticate';
import { Estimate } from '../../+state/estimates.reducer';
import { ManageEstimate } from './manage-estimate.model';
import { Router } from '@angular/router';
import { confirm } from 'devextreme/ui/dialog';

@Component({
  selector: 'mep-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit, OnDestroy {
  popupVisible: boolean;
  popupVisibleEdit: boolean;
  estSelId: string;
  estSelName: string;
  estimates$ = this.estimateService.allEstimates$;
  estimatesLoaded$ = this.estimateService.loaded$;
  selectedEstimates$ = this.estimateService.selectedEstimates$;
  loadedSubscription: Subscription;
  selectedSubscription: Subscription;
  authState: Observable<fromActionReducer.AppState>;
  selectedEstimate: Estimate;
  selectedIndex: number;
  deleted: boolean;
  estimtateManageFormValues: ManageEstimate = { manageAction: 'View Drawings' };
  manageEstimateOptions: string[] = ['View Drawings', 'Copy Estimate', 'Delete Estimate',];
  //estListLength: number;
  estimtateCreateFormValues: Estimate = {
    id: null, name: null, estimateid: null, estimatorName: null,
    dueDate: new Date(), systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false, projectId: null, createdDate: new Date(), modifiedDate: new Date(), deletedDate: new Date()
  };
  constructor(private estimateService: EstimatesFacade, private router: Router, private toastService: ToastService) {
  }

  ngOnInit() {

    //so we don't overwrite loaded estimates
    this.loadedSubscription = this.estimatesLoaded$.subscribe(loaded => {
      console.log("this.estimatesLoaded$:" + loaded)
      if (loaded) {
        this.estimates$.subscribe(() => {
        });
      }
    });

  }

  buttonOptionsManageEstimate: any = {
    text: 'Submit',
    useSubmitBehavior: true,
    width: '50%',
    type: 'success'
  };
 
  selectEstimate(estimate, index) {

    this.deleted = false;
    // to do: add to usersettings in Mongo to keep active Estimate tracked; estimate.id
    this.selectedSubscription = this.estimates$.subscribe(loaded => {
      console.log("this.estimatesLoaded$:" + loaded)
      if (loaded) {

        this.selectedEstimate = loaded[index];  
        alert('Image for ' + this.selectedEstimate.name + ' was clicked and will route to takeoff');
        this.selectedIndex = index; 
        this.estimateService.selectEstimate(this.selectedEstimate.id);
        this.estSelId = this.selectedEstimate.id;
        this.estSelName = this.selectedEstimate.name;

      }
    });
  }


  manangeEstimates() {
    this.router.navigate(['estimates/edit']);

  }

  createEstimate(){
    this.estimtateCreateFormValues = {
      id: null, name: null, estimateid: null, estimatorName: null,
      dueDate: new Date(), systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false, projectId: null, createdDate: new Date(), modifiedDate: new Date(), deletedDate: new Date()
    };
    this.popupVisible = true;
  }

  deleteEstimate(estimate, index) {

    const result = confirm('Are you sure you want to delete the estimate' + estimate.name + '?  This cannot be undone', 'Delete Estimate');
    result.then((dialogResult: any) => {
      // alert(dialogResult ? 'Confirmed' : 'Canceled');
      if (dialogResult) {
            this.estimateService.deleteEstimate(index, estimate.id);
      }
    });
  }

  editEstimate(estimate,index) {
  //  this.selectedSubscription = this.estimates$.subscribe(loaded => {
      //console.log("this.estimatesLoaded$:" + loaded)
     // if (loaded) {
       // this.selectedEstimate = loaded[index];

        // dispatch action via facade to set the estimate selectedId
        this.estimateService.selectEstimate(estimate.id);
       
        this.estSelName = estimate.name;
        this.estimtateCreateFormValues.id = estimate.id;
        this.estimtateCreateFormValues.name = estimate.name;
        this.estimtateCreateFormValues.estimatorName = estimate.estimatorName;
        this.estimtateCreateFormValues.systemOfMeasurement = estimate.systemOfMeasurement
        this.estimtateCreateFormValues.estimateid = estimate.estimateid;

        this.popupVisibleEdit = true; 
        
        return false;
    //  }
  //  });
  }

  copyEstimate(estimate) {

    alert('Copy Clicked for Estimate:' + estimate.name);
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
