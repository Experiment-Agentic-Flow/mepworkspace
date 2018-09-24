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
import { confirm } from 'devextreme/ui/dialog';

@Component({
  selector: 'mep-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit, OnDestroy {

  contextMenuItems = [
    { text: "Duplicate" },
    { text: "Delete" },
    { text: "Edit" },
    {
        text: "Clipboard",
        items: [
            { text: "Copy" },
            { text: "Clear" },
            { text: "Paste" }
        ]
    }
];

  popupVisible: boolean;
  popupVisibleEdit: boolean;
  estSelId: string;
  estSelName: string;
  popupManageEstimateVisible = false;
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

  estimtateCreateFormValues: Estimate = {id: '', name: '',  estimateid: '', estimatorName: '', 
  dueDate: new Date(), systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false, projectId: '', createdDate:new Date(), modifiedDate: new Date(), deletedDate: new Date() };
  constructor(private estimateService: EstimatesFacade, private router: Router, private toastService: ToastService) {

  }
  buttonOptionsManageEstimate: any = {
    text: 'Submit',
    useSubmitBehavior: true,
    width: '50%',
    type: 'success'
  };

myAlert(data){

  alert(data.name);
}

  itemClick(e, data, index) {
    alert(data.name);
    if (!e.itemData.items) {
        this.toastService.info("The \"" + e.itemData.text + "\" item was clicked");

    if (e.itemData.text === 'Delete'){
      const result = confirm('Are you sure you want to delete the estimate' + data.name + '?  This cannot be undone', 'Delete Estimate');
       result.then((dialogResult: any) => {
       // alert(dialogResult ? 'Confirmed' : 'Canceled');
        if (dialogResult)
        {
          this.selectedSubscription = this.estimates$.subscribe(loaded => {
            console.log("this.estimatesLoaded$:" + loaded)
            if (loaded) {
              const selectedIndex = loaded.findIndex(p => p.id == data.id);
              //this.selectedEstimate = loaded[selectedIndex];
              //this.selectedIndex = selectedIndex;
              // dispatch action via facade to set the estimate selectedId
              // this.estimateService.selectEstimate(this.selectedEstimate.id);
              //this.estSelId = this.selectedEstimate.id;
              //this.estSelName = this.selectedEstimate.name;
              this.estimateService.deleteEstimate(selectedIndex, data.id);
            }
            });
        }
    });
    }

    if (e.itemData.text === 'Edit'){
     
      this.selectedSubscription = this.estimates$.subscribe(loaded => {
        console.log("this.estimatesLoaded$:" + loaded)
        if (loaded) {
          const selectedJobIndex = loaded.findIndex(p => p.id == data.id);
          this.selectedEstimate = loaded[selectedJobIndex];
        
          //this.selectedIndex = selectedJobIndex;
          // dispatch action via facade to set the estimate selectedId
          // this.estimateService.selectEstimate(this.selectedEstimate.id);
          //this.estSelId = this.selectedEstimate.id;
          this.estSelName = this.selectedEstimate.name;
          this.estimtateCreateFormValues.id = this.selectedEstimate.id;
          this.estimtateCreateFormValues.name = this.selectedEstimate.name;
          this.estimtateCreateFormValues.estimatorName =  this.selectedEstimate.estimatorName;
          this.estimtateCreateFormValues.systemOfMeasurement = this.selectedEstimate.systemOfMeasurement
          this.estimtateCreateFormValues.estimateid = this.selectedEstimate.estimateid;
       
          this.popupVisibleEdit = true;
        }
        });

    
    }
  }
}
gotoTakeoff(est){
  alert('Image for ' + est.name + ' was clicked and will route to takeoff');

}
  ngOnInit() {
  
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

    this.popupManageEstimateVisible = true;
  }


  manangeEstimates(){
    this.router.navigate(['estimates/edit']);

  }
  
  /*onFormSubmit(e) {
    this.popupManageEstimateVisible = false;
    const formVals = this.estimtateManageFormValues;

    if (formVals.manageAction === 'Delete Estimate') {

    
      //call facade to dispatch etimate action for deleting a record
      //use this.estSelId value for estimate.id to send to delete payload

      this.onDelete(this.selectedIndex, this.estSelId);
      this.deleted = true;
      this.toastService.success('Estimate Deleted');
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
  }*/

  // onDelete(selectedIndex, estSelId) {
  //   this.estimateService.deleteEstimate(selectedIndex, estSelId);
  // }

  ngOnDestroy(): void {
    if (this.loadedSubscription) {
      this.loadedSubscription.unsubscribe();
    }
    if (this.selectedSubscription) {
      this.selectedSubscription.unsubscribe();
    }
  }

}
