import { ConfigureMaterialFacade, ContextSetting} from '@hcworkspace/persist';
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

  searchTerm = ''
  estimatesFilter:  { name: string}

  popupVisible: boolean;
  popupVisibleEdit: boolean;

  estimates$ = this.estimatesFacade.allEstimates$.pipe(
    map(estimates =>
      estimates.sort((a, b) => {
        return a.createdDate === b.createdDate ? 0 : a.createdDate > b.createdDate ? -1 : 1
      })
    ),
  );

  estimatesLoaded$ = this.estimatesFacade.loaded$;
  selectedEstimate: Estimate;
  selectedIndex: number;
  alive = true;
  //context: ContextSetting = ContextSetting.Estimate;  
  deleteEstimateIndex: number;

  estimtateEditFormValues: Estimate = <any>{
    id: null, name: null, estimateid: null, estimatorName: null,
    dueDate: null, systemOfMeasurement: 'US customary units (feet, inches)', isDeleted: false, projectId: null
  };

  estimtateCreateFormValues: Estimate = <any>{
    id: null, name: null, estimateid: null, estimatorName: null,
    dueDate: null, systemOfMeasurement: 'US customary units (feet, inches)', isDeleted: false, projectId: null
  };

  constructor(private estimatesFacade: EstimatesFacade, private router: Router, private configureMaterialService: ConfigureMaterialFacade,
    private toastService: ToastService) {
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
        this.estimatesFacade.selectEstimate(this.selectedEstimate.id);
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
              this.estimatesFacade.deleteEstimate(this.deleteEstimateIndex, estimate.id);
            }
          }
        });

      }
    });
  }

  editEstimate(estimate: Estimate) {
    this.estimtateEditFormValues = { ...estimate };
    this.popupVisibleEdit = true;

    return false;
  }

  onEstimateEdited() {
    this.popupVisibleEdit = false;
  }

  onEstimateSaveCanceled(){
    this.popupVisibleEdit = false;
    this.popupVisible = false;
  }

  onEstimateCreated() {
    this.popupVisible = false;
  }

  copyEstimate(estimate) {
    alert('Copy Clicked for Estimate:' + estimate.name);
  }

  ngOnDestroy() {
    this.alive = false;
  }

  onFilterChanged(searchTerm: string) {
    this.estimatesFilter = { name: searchTerm };
  }
}
