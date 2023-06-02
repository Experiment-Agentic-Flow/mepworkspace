import { Component, OnInit } from '@angular/core';
import {
  FilterOptions,
  QuantityTakeoffFacade,
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
  RequestOptions,
} from '@hcworkspace/viconext/qty-takeoff/data-access';
import { take } from 'rxjs/operators';
import { QuantityTakeoffItem } from '@hcworkspace/viconext/qty-takeoff/model';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-takeoff-manager-overview',
  templateUrl: './takeoff-manager-overview.component.html',
  styleUrls: ['./takeoff-manager-overview.component.scss'],
})
export class TakeoffManagerOverviewComponent implements OnInit {
  newlyAddedTakeoffItem: QuantityTakeoffItem;
  takeoffItems: DataSource;
  filter: FilterOptions;
  mockSelectedEstimateId = '094c1af3-93f6-4f3b-9b00-e88e7e0f111a'; // hardcode for now
  isAddTakeoffItemSliderOpened = false;

  constructor(
    private quantityTakeoffFacade: QuantityTakeoffFacade,
    private quantityTakeoffService: QuantityTakeoffService,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade
  ) {
    this.quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded();
  }

  ngOnInit(): void {
    this.filter = {
      estimateId: this.mockSelectedEstimateId,
    };
    const requestOptions: RequestOptions = {
      filterOptions: this.filter,
    };
    this.takeoffItems = this.quantityTakeoffService.getDataSourceConfiguration(this.takeoffItems, requestOptions);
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

  onTakeoffPanelClose() {
    this.isAddTakeoffItemSliderOpened = false;
  }
}
