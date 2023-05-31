import { Component, OnInit } from '@angular/core';
import {
  FilterOptions,
  QuantityTakeoffFacade,
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
  RequestOptions,
} from '@hcworkspace/viconext/qty-takeoff/data-access';
import { filter, take, takeUntil } from 'rxjs/operators';
import { QuantityTakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';
import DataSource from 'devextreme/data/data_source';
import { StateService } from '../../application-services/state.service';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-takeoff-manager-overview',
  templateUrl: './takeoff-manager-overview.component.html',
  styleUrls: ['./takeoff-manager-overview.component.scss'],
})
export class TakeoffManagerOverviewComponent implements OnInit {
  newlyAddedTakeoffItem: QuantityTakeoffItem;
  takeoffItems: DataSource;
  filter: FilterOptions;
  isAddTakeoffItemSliderOpened = false;
  private unsubscribe = new Subject();

  constructor(
    private quantityTakeoffFacade: QuantityTakeoffFacade,
    private quantityTakeoffService: QuantityTakeoffService,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private stateService: StateService
  ) {
    this.quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded();
  }

  ngOnInit(): void {
    this.stateService.selectedEstimateId$
      .pipe(
        takeUntil(this.unsubscribe),
        filter((selectedEstimateId) => selectedEstimateId != null)
      )
      .subscribe((selectedEstimateId) => {
        this.filter = {
          estimateId: selectedEstimateId,
        };
        const requestOptions: RequestOptions = {
          filterOptions: this.filter,
        };
        this.takeoffItems = this.quantityTakeoffService.getDataSourceConfiguration(this.takeoffItems, requestOptions);
      });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  onAddTakeoffButtonClick() {
    this.isAddTakeoffItemSliderOpened = true;
    this.quantityTakeoffFacade.onAddQuantityTakeoffButtonClick();
  }

  onTakeoffPanelAddTakeoff() {
    this.quantityTakeoffFacade.commitQuantityTakeoff(this.newlyAddedTakeoffItem);
    
    this.quantityTakeoffFacade.quantityTakeoffItem$.pipe(take(1)).subscribe((newTakeoffItem) => {
      this.newlyAddedTakeoffItem = newTakeoffItem;
      this.quantityTakeoffFacade.commitSuccess(this.newlyAddedTakeoffItem);
    });
  }

  onTakeoffPanelClose() {
    this.isAddTakeoffItemSliderOpened = false;
  }
}
