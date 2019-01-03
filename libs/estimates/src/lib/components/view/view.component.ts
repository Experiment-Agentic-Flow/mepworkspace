import { ConfigureMaterialFacade, AuthFacade, EnvironmentEnum } from '@hcworkspace/persist';
import { Router } from '@angular/router';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/persist';
import { Estimate } from '@hcworkspace/persist';
import { confirm } from 'devextreme/ui/dialog';
import { takeWhile, withLatestFrom, map, tap } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/toast';

@Component({
  selector: 'mep-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit, OnDestroy {

  showButtonsId = null;
  query = '';
  popupVisible: boolean;
  popupVisibleEdit: boolean;

  // Sort createdDate desc
  estimates$ = this.estimateService.allEstimates$.pipe(
    map(estimates => estimates.sort((a, b) => a.createdDate == b.createdDate ? 0 : a.createdDate > b.createdDate ? -1 : 1)),
    tap(es => console.log(es))
  );

  estimatesLoaded$ = this.estimateService.loaded$;
  selectedEstimate: Estimate;
  selectedIndex: number;
  alive = true;
  context: string = EnvironmentEnum.estimate;
  deleteEstimateIndex: number;
  estimtateEditFormValues: Estimate = <any>{
    id: null, name: null, estimateid: null, estimatorName: null,
    dueDate: null, systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false, projectId: null
  };

  estimtateCreateFormValues: Estimate = <any>{
    id: null, name: null, estimateid: null, estimatorName: null,
    dueDate: null, systemOfMeasurement: 'Imperial (feet, inches)', isDeleted: false, projectId: null
  };

  constructor(private estimateService: EstimatesFacade, private router: Router, private configureMaterialService: ConfigureMaterialFacade,
    private toastService: ToastService, private authFacade: AuthFacade) {
  }

  ngOnInit() {
    this.estimatesLoaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.estimates$)).subscribe(([isLoaded, estimates]) => {
      if (isLoaded) {
        this.toastService.success('Estimates Loaded');
      }
    });
  }

  selectEstimate(id: string) {
    // to do: add to usersettings in Mongo to keep active Estimate tracked; estimate.id
    this.estimates$.pipe(takeWhile(() => this.alive)).subscribe(estimates => {
      if (estimates && estimates.length > 0) {

        const estimateIndex = estimates.findIndex(x => x.id === id);
        this.selectedEstimate = estimates[estimateIndex];
        this.estimateService.selectEstimate(this.selectedEstimate.id);
        //TODO: consider dispatching this action from an EstimateSelected Effect
        this.configureMaterialService.loadAllConfigureMaterialByEstimate(this.selectedEstimate.id, this.context);
        //TOOO: this is where drawings should be loaded, 
        //then they can skip the drawings page and go straight
        //to takeoff/ticksheet
        this.router.navigate(['drawings']);
      }
    });
  }

  createEstimate() {
    this.popupVisible = true;
  }

  deleteEstimate(estimate) {

    const result = confirm('Are you sure you want to delete the estimate' + estimate.name + '?  This cannot be undone', 'Delete Estimate');
    result.then((dialogResult: any) => {
      if (dialogResult) {

        this.estimates$.pipe(takeWhile(() => this.alive)).subscribe(estimates => {
          if (estimates && estimates.length > 0) {
            const estimateToDelete = estimates.find(x => x.id === estimate.id);
            if (estimateToDelete) {
              this.deleteEstimateIndex = estimates.findIndex(x => x.id === estimate.id);
              this.estimateService.deleteEstimate(this.deleteEstimateIndex, estimate.id);
            }
          }
        });

      }
    });
  }

  editEstimate(estimate) {
    // dispatch action via facade to set the estimate selectedId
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

  showButtons(id) {
    this.showButtonsId = id;
  }

  hideButtons() {
    this.showButtonsId = null;
  }

  ngOnDestroy() {
    this.alive = false;
  }
  //devnote: keep per may turn back up later if we want a place to see all jobs and
  //edit them in a grid
  // manangeEstimates() {
  //   this.router.navigate(['estimates/edit']);
  // }
}
