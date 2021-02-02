import { Observable } from 'rxjs';
import { Component, OnInit, OnDestroy } from '@angular/core';
import {
  EstimateLineItem,
  EstimateLineItemService,
  FilterOptions,
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import DataSource from 'devextreme/data/data_source';
import { combineLatest, from } from 'rxjs';
import { take, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ToastService } from '@hcworkspace/utils-common';

@Component({
  selector: 'mep-custom-items-overview',
  templateUrl: './custom-items-overview.component.html',
  styleUrls: ['./custom-items-overview.component.scss'],
})
export class CustomItemsOverviewComponent implements OnInit, OnDestroy {
  itemsDataSource: DataSource;
  isAlive = true;
  filter: FilterOptions;
  isCustomItemSubmitted$: Observable<boolean>;

  constructor(
    private stateService: StateService,
    private estimateLineItemService: EstimateLineItemService,
    private toastService: ToastService
  ) {
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([selectedEstimateId, accessToken]) => {
        this.filter = {
          estimateId: selectedEstimateId,
          catalog: 'Custom',
        };
        this.itemsDataSource = this.estimateLineItemService.loadItems(this.itemsDataSource, accessToken, this.filter);
      });
    this.isCustomItemSubmitted$ = this.stateService.isCustomItemSubmitted$;
  }

  ngOnInit() {}

  onCustomItemFormSubmit(eventObject: { estimateItem: EstimateLineItem }) {
    const insertAction$ = from(this.itemsDataSource.store().insert(eventObject.estimateItem));
    insertAction$.pipe(take(1)).subscribe((result: EstimateLineItem) => {
      if (result && result.id) {
        this.itemsDataSource.reload();
      } else {
        this.toastService.createToast('There was a server error and takeoff item result is not valid!', 'error');
      }
      this.stateService.updateCustomItemSubmittedSource(true);
    });
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
