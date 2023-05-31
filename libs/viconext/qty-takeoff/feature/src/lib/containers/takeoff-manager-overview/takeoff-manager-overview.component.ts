import { Component, OnDestroy, OnInit } from '@angular/core';
import { FilterOptions, QuantityTakeoffFacade, QuantityTakeoffManagerFacade, QuantityTakeoffService, RequestOptions } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { take } from 'rxjs/operators';
import { QuantityTakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-takeoff-manager-overview',
  templateUrl: './takeoff-manager-overview.component.html',
  styleUrls: ['./takeoff-manager-overview.component.scss'],
})
export class TakeoffManagerOverviewComponent implements OnInit, OnDestroy {
  newlyAddedTakeoffItem: QuantityTakeoffItem;
  takeoffItems: DataSource;
  filter: FilterOptions;
  mockSelectedEstimateId = 'est-2'; // hardcode for now
  isAddTakeoffItemSliderOpened = false;

  constructor(private quantityTakeoffFacade: QuantityTakeoffFacade, private quantityTakeoffService: QuantityTakeoffService, private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade) { }

  ngOnInit(): void {
    this.filter = {
      estimateId: this.mockSelectedEstimateId,
    };
    const requestOptions: RequestOptions = {
      filterOptions: this.filter,
    };
    this.takeoffItems = this.quantityTakeoffService.getDataSourceConfiguration(this.takeoffItems, requestOptions);
  }

  ngOnDestroy(): void {
    this.quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded();
  }

  onAddTakeoffButtonClick() {
    this.isAddTakeoffItemSliderOpened = true;
    this.quantityTakeoffFacade.onAddQuantityTakeoffButtonClick();
  }

  onTakeoffPanelAddTakeoff() {
    this.quantityTakeoffFacade.commitQuantityTakeoff();
    this.quantityTakeoffFacade.quantityTakeoffItem$.pipe(take(1)).subscribe((newTakeoffItem) => {
      this.newlyAddedTakeoffItem = newTakeoffItem;

      this.quantityTakeoffFacade.commitSuccess();
    });
  }

  onTakeoffPanelClose(){
    this.isAddTakeoffItemSliderOpened = false;
  }
}
