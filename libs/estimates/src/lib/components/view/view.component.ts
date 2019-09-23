import { EstimateViewModel, DuplicateEstimateViewModel } from '@hcworkspace/persist';
import { Component, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/persist';
import { Estimate } from '@hcworkspace/persist';
import { custom } from 'devextreme/ui/dialog';
import { map } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { LogsFacade } from '@hcworkspace/logger';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit {
  searchTerm = '';
  estimatesFilter: { name: string };
  isCreateEstimatePopupVisible$: Observable<boolean>;
  isEditEstimatePopupVisible$: Observable<boolean>;
  isDuplicateEstimatePopupVisible$: Observable<boolean>;

  estimates$ = this.estimatesFacade.allEstimates$.pipe(
    map(estimates =>
      estimates.sort((a, b) => {
        return a.createdDate === b.createdDate ? 0 : a.createdDate > b.createdDate ? -1 : 1;
      })
    )
  );
  estimatesLoaded$ = this.estimatesFacade.loaded$;

  selectedEstimate: Estimate;
  selectedIndex: number;
  deleteEstimateIndex: number;
  user: string;

  estimateViewModel: EstimateViewModel;
  dupEstimateViewModel: DuplicateEstimateViewModel;

  constructor(private estimatesFacade: EstimatesFacade, private logsFacade: LogsFacade, private route: ActivatedRoute) {
  }

  ngOnInit() {
    this.user  = this.route.snapshot.data['user'];
    // estimates being loaded via resolver service, page should not render if load fails therefore show message
    this.logsFacade.saveLog('Estimates Loaded', 'success');
   
  }

  selectEstimate(id: string) {
    this.estimatesFacade.selectEstimate(id);
  }

  createEstimate() {
    //console.log("user b = " + this.user);
    this.estimateViewModel = new EstimateViewModel(this.user);
    this.estimatesFacade.setEstimateCreatePopupVisibleStatus(true);  
    this.isCreateEstimatePopupVisible$ = this.estimatesFacade.estimateCreatePopupVisibleStatus$;
  }

  deleteEstimate(estimate: Estimate) {
    const result = custom({
      title: "Delete estimate",
      message: "Are you sure you want to delete the estimate <strong>" + estimate.name + "</strong>? This cannot be undone.",
      buttons: [{
        text: "Cancel",
        onClick: (e) => {
          return false;
        }
      }, {
        text: "Delete",
        elementAttr: { class: 'modal-delete-button' },
        onClick: (e) => {
          return true;
        }
      } ],
      showTitle: true
    }).show();

    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.estimatesFacade.deleteEstimate(estimate.id);
      }
    });
  }

  editEstimate(estimate: Estimate) {
    this.estimateViewModel = { ...estimate };
    this.estimatesFacade.setEstimateEditPopupVisibleStatus(true);
    this.isEditEstimatePopupVisible$ = this.estimatesFacade.estimateEditPopupVisibleStatus$;
    return false;
  }

  onEstimateEdited() {
    this.estimatesFacade.setEstimateEditPopupVisibleStatus(false);
  }

  onEstimateSaveCanceled() {
    this.estimatesFacade.setEstimateEditPopupVisibleStatus(false);
    this.estimatesFacade.setEstimateCreatePopupVisibleStatus(false);  
  }

  onEstimateCreated() {
    this.estimatesFacade.setEstimateCreatePopupVisibleStatus(false);  
  }

  copyEstimate(estimate) {
    this.dupEstimateViewModel = new DuplicateEstimateViewModel(estimate.id);
    this.estimatesFacade.setEstimateDuplicatePopupVisibleStatus(true);  
    this.isDuplicateEstimatePopupVisible$ = this.estimatesFacade.estimateDuplicatePopupVisibleStatus$;
  }

  onEstimateDuplicate(estimate : DuplicateEstimateViewModel) {
    if (estimate.duplicate) {
      this.estimatesFacade.duplicateEstimate(estimate);
    }
    this.estimatesFacade.setEstimateDuplicatePopupVisibleStatus(false);  
  }
  onEstimateDuplicateCanceled(){
    this.estimatesFacade.setEstimateDuplicatePopupVisibleStatus(false);  
  }

  onFilterChanged(searchTerm: string) {
    this.estimatesFilter = { name: searchTerm };
  }

}
