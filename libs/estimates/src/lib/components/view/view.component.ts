import { EstimateViewModel, DuplicateEstimateViewModel } from '@hcworkspace/persist';
import { Component, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/persist';
import { Estimate } from '@hcworkspace/persist';
import { confirm } from 'devextreme/ui/dialog';
import { map } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { LogsFacade } from '@hcworkspace/logger';

@Component({
  selector: 'mep-view',
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss']
})
export class ViewComponent implements OnInit {
  searchTerm = '';
  estimatesFilter: { name: string };

  popupVisible: boolean;
  popupVisibleEdit: boolean;
  popupVisibleDuplicate: boolean;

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

  constructor(private estimatesFacade: EstimatesFacade, private logsFacade: LogsFacade, private route: ActivatedRoute) {}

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
    this.popupVisible = true;
  }

  deleteEstimate(estimate: Estimate) {
    const result = confirm(
      'Are you sure you want to delete the estimate' + estimate.name + '?  This cannot be undone',
      'Delete Estimate'
    );
    result.then((dialogResult: any) => {
      if (dialogResult) {
        this.estimatesFacade.deleteEstimate(estimate.id);
      }
    });
  }

  editEstimate(estimate: Estimate) {
    this.estimateViewModel = { ...estimate };
    this.popupVisibleEdit = true;

    return false;
  }

  onEstimateEdited() {
    this.popupVisibleEdit = false;
  }

  onEstimateSaveCanceled() {
    this.popupVisibleEdit = false;
    this.popupVisible = false;
  }

  onEstimateCreated() {
    this.popupVisible = false;
  }

  copyEstimate(estimate) {
    this.dupEstimateViewModel = new DuplicateEstimateViewModel();
    this.dupEstimateViewModel.originalId = estimate.id;
    this.dupEstimateViewModel.name = '';
    this.popupVisibleDuplicate = true;

  }

  onEstimateDuplicate() {
    if (this.dupEstimateViewModel.duplicate) {

    }
    this.popupVisibleDuplicate = false;

  }

  onFilterChanged(searchTerm: string) {
    this.estimatesFilter = { name: searchTerm };
  }
}
