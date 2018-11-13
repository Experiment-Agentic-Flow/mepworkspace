import { LoadConfigure } from './../../../../../persist/src/lib/+state/material/configure/configure.actions';
import { ConfigureFacade } from '@hcworkspace/persist';
import { Router } from '@angular/router';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { EstimatesFacade } from  '@hcworkspace/persist';
import { Subscription } from 'rxjs';
import { Estimate } from '@hcworkspace/persist';
import { confirm } from 'devextreme/ui/dialog';
 
 
@Component({
  selector: 'mep-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})




export class ViewComponent implements OnInit, OnDestroy {

  name = 'Angular 5';
  showButtonsId = null;
  query = '';
  popupVisible: boolean;
  popupVisibleEdit: boolean;
  estimates$ = this.estimateService.allEstimates$;
  estimatesLoaded$ = this.estimateService.loaded$;
  selectedEstimates$ = this.estimateService.selectedEstimates$;
  loadedSubscription: Subscription;
  selectedSubscription: Subscription;
  selectedEstimate: Estimate;
  selectedIndex: number;
  estimtateEditFormValues: Estimate = {
    id: null, name: null, estimateid: null, estimatorName: null,
    dueDate: null, systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false, projectId: null
  };
  //devnote: Estimate is interface so can't instantiate new
  estimtateCreateFormValues: Estimate = {
    id: null, name: null, estimateid: null, estimatorName: null,
    dueDate: null, systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false, projectId: null
  };

  constructor(private estimateService: EstimatesFacade, private router: Router, private configureService: ConfigureFacade) {
  }

  buttonOptionsManageEstimate: any = {
    text: 'Submit',
    useSubmitBehavior: true,
    width: '50%',
    type: 'success'
  };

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

  selectEstimate(index) {

    // to do: add to usersettings in Mongo to keep active Estimate tracked; estimate.id
    this.selectedSubscription = this.estimates$.subscribe(loaded => {
      console.log("this.estimatesLoaded$:" + loaded)
      if (loaded) {

        this.selectedEstimate = loaded[index];
        //alert('Image for ' + this.selectedEstimate.name + ' was clicked and will route to takeoff');
        this.selectedIndex = index;
        this.estimateService.selectEstimate(this.selectedEstimate.id);
        this.configureService.loadAll(this.selectedEstimate.id);
        this.router.navigate(['drawings']);
      }
    });
  }

  createEstimate() {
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

  editEstimate(estimate) {
    // dispatch action via facade to set the estimate selectedId
    this.estimateService.selectEstimate(estimate.id);
    this.estimtateEditFormValues.id = estimate.id;
    this.estimtateEditFormValues.name = estimate.name;
    this.estimtateEditFormValues.estimatorName = estimate.estimatorName;
    this.estimtateEditFormValues.systemOfMeasurement = estimate.systemOfMeasurement
    this.estimtateEditFormValues.estimateid = estimate.estimateid;
    this.estimtateEditFormValues.dueDate = estimate.dueDate;
    this.popupVisibleEdit = true;

    return false;
  }

  onEstimateEdited() {
    this.popupVisibleEdit = false;
  }

  onEstimateCreated() {
    this.popupVisible = false;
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

  showButtons(id) {
    this.showButtonsId = id;
  }

  hideButtons(){
    this.showButtonsId = null;
  }

  //devnote: keep per may turn back up later if we want a place to see all jobs and
  //edit them in a grid
  // manangeEstimates() {
  //   this.router.navigate(['estimates/edit']);
  // }
}
