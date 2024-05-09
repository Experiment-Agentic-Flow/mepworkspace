import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatListModule, MatSelectionListChange } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Subscription, concat } from 'rxjs';
import { FilterOption, FilterOptions, Regulation } from '../../../../../../common/data-access/src/lib/common.models';
import { DeviceData, ProtectivedeviceFacade, SelectionDevice } from '../../../../../data-access/src/';
import { ActivatedRoute } from '@angular/router';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import {setupTransloco} from '../../../../../../common/data-access/src/lib/transloco.helper';
import { loader } from '../../transloco.scope';
import {SelectorFilterComponent} from '../../../../../../common/components/selector-filter/src/lib/selector-filter/selector-filter.component';

@Component({
  selector: 'mep-protectivedevice-selector',
  standalone: true,
  imports: [CommonModule,
    FormsModule,
    MatListModule,
    MatSelectModule,
    MatToolbarModule,
    TranslocoDirective,
    SelectorFilterComponent
  ],
  templateUrl: './protectivedevice-selector.component.html',
  styleUrls: ['./protectivedevice-selector.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    provideTranslocoScope({
      scope: 'pd',
      loader: loader,
    }),
  ]
})
export class ProtectivedeviceSelectorComponent implements OnInit, OnDestroy {
  subscriptions: Subscription[] = []

  totalItems: number | undefined;
  selectionItems: Array<SelectionDevice> | undefined;
  lastAddedPage: number | undefined;

    manufacturerOptions: Array<string>;
    selectedManufacturerOptions: Array<string>;
    manufacturerFilterOpts: FilterOptions<string>;
    constructor(private protectivedeviceFacade: ProtectivedeviceFacade, route: ActivatedRoute, translocoService: TranslocoService) {
    let lang = route.snapshot.queryParamMap.get('lang') ?? 'en';
    setupTransloco(translocoService, lang);
    this.initialize();

    this.manufacturerOptions = new Array<string>("M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9");
    this.selectedManufacturerOptions = new Array<string>;
    
    this.manufacturerFilterOpts = { options: [ 
    { displayValue: "M1", isSelected: false, value: "M1" },
    { displayValue: "M2", isSelected: false, value: "M2" }, 
    { displayValue: "M3", isSelected: true, value: "M3" },
    { displayValue: "M4", isSelected: false, value: "M4" },
    { displayValue: "M5", isSelected: false, value: "M5" }, 
    { displayValue: "M6", isSelected: true, value: "M6" },
    { displayValue: "M7", isSelected: false, value: "M7" },
    { displayValue: "M8", isSelected: false, value: "M8" }, 
    { displayValue: "M9", isSelected: true, value: "M9" },
    { displayValue: "M10", isSelected: false, value: "M10" },
    { displayValue: "M11", isSelected: false, value: "M11" }, 
    { displayValue: "M12", isSelected: true, value: "M12" }
     ] }
    
  }

  ngOnInit(): void {
    let getFilteredRequest = {
      regulation: Regulation.UkAmendment2,
      pageIndex: 0,
      pageSize: 1000
    };
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  initialize(): void {
    let subscription1$ = this.protectivedeviceFacade.getFilteredResponse$.pipe().subscribe(getFilteredResponse => {
      if (getFilteredResponse !== null && getFilteredResponse !== undefined) {
        if (this.totalItems === undefined) {
          this.totalItems = getFilteredResponse.totalItems;
        }

        if (this.selectionItems === undefined) {
          this.selectionItems = this.convertDeviceDataToSelectionDevice(getFilteredResponse.items);
        }
        else {
          this.selectionItems = this.selectionItems.concat(this.convertDeviceDataToSelectionDevice(getFilteredResponse.items));
        }

        this.lastAddedPage = getFilteredResponse.pageIndex;
      }
    });

    this.subscriptions.push(subscription1$);
  }

  convertDeviceDataToSelectionDevice(deviceDataItems: Array<DeviceData>): Array<SelectionDevice> {
    let selectionDeviceItems = new Array<SelectionDevice>;

    deviceDataItems.forEach(deviceDataItem => {
      let selectionDeviceRatings = new Array<number>;
      // isAutoRating is true when the value "-1" is used for the rating.
      selectionDeviceRatings.push(-1);
      selectionDeviceRatings = selectionDeviceRatings.concat(deviceDataItem.ratings!);

      let selectionDevice = {
        deviceData: deviceDataItem,
        isAutoRating: true,
        // isAutoRating is true when the value "-1" is used for the rating.
        rating: -1,
        ratings: selectionDeviceRatings
      };

      selectionDeviceItems.push(selectionDevice);
    });

    return selectionDeviceItems;
  }

  showProtectiveDeviceSelector(): boolean {
    return this.selectionItems !== undefined && this.selectionItems !== null;
  }

  select(selectionDevice: SelectionDevice): void {
    let rating = selectionDevice.rating == -1 ? "Auto" : `${selectionDevice.rating} A`;
    console.log(`${selectionDevice.deviceData.manufacturer} - ${selectionDevice.deviceData.family} - ${selectionDevice.deviceData.type} - ${selectionDevice.deviceData.protection} - ${rating} was selected`);
  }

  isShowMoreButtonVisible(): boolean {
    return this.selectionItems!.length < this.totalItems!;
  }

  showMore(): void {
    let getFilteredRequest = {
      regulation: Regulation.UkAmendment2,
      pageIndex: this.lastAddedPage! + 1,
      pageSize: 1000
    };
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
  }
    manufacturerFiltersChange(e: MatSelectionListChange) {
        this.selectedManufacturerOptions = [];
        e.source.selectedOptions.selected.forEach(option => {
            this.selectedManufacturerOptions.push(option.value)
        });

        console.log(this.selectedManufacturerOptions);
    }

    onManFilterUpdated(manFilterOpts: FilterOptions<string>) : void {
      console.log("Received Manufacturer filter options");
      manFilterOpts.options.forEach(x => 
        console.log(`DisplayValue: ${x.displayValue}; Value: ${x.value}; IsSelected: ${x.isSelected}`)
      );
    }
}
