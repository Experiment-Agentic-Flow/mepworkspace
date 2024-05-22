import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute } from '@angular/router';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import { Subscription } from 'rxjs';
import { SelectorFilterComponent } from '../../../../../../common/components/selector-filter/src/lib/selector-filter/selector-filter.component';
import { FilterOption, FilterOptions, Regulation } from '../../../../../../common/data-access/src/lib/common.models';
import { setupTransloco } from '../../../../../../common/data-access/src/lib/transloco.helper';
import { DeviceData, GetFilteredResponse, PdSelectorAction, ProtectivedeviceFacade, SelectionDevice } from '../../../../../data-access/src/';
import { loader } from '../../transloco.scope';

@Component({
  selector: 'mep-protectivedevice-selector',
  standalone: true,
  imports: [CommonModule,
    FormsModule,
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

  action: PdSelectorAction;

  manufacturerFilterOpts: FilterOptions<string> | undefined;
  selectedManufacturerOpts: Array<string> | undefined;

  constructor(private protectivedeviceFacade: ProtectivedeviceFacade, route: ActivatedRoute, translocoService: TranslocoService) {
    let lang = route.snapshot.queryParamMap.get('lang') ?? 'en';
    setupTransloco(translocoService, lang);
    this.initialize();

    this.action = PdSelectorAction.Initialization;
  }

  ngOnInit(): void {
    let getFilteredRequest = {
      regulation: Regulation.UkAmendment2,
      pageIndex: 0,
      pageSize: 1000,
      manufacturers: this.selectedManufacturerOpts
    };
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  initialize(): void {
    let subscription1$ = this.protectivedeviceFacade.getFilteredResponse$.pipe().subscribe(getFilteredResponse => {
      if (getFilteredResponse !== null && getFilteredResponse !== undefined) {
        this.totalItems = getFilteredResponse.totalItems;

        switch (this.action) {
          case PdSelectorAction.Initialization:
          case PdSelectorAction.ModifyFilter:
            console.log("PdSelectorAction: " + PdSelectorAction[this.action]);
            this.selectionItems = this.convertDeviceDataToSelectionDevice(getFilteredResponse.items);
            break;
          case PdSelectorAction.ShowMore:
            console.log("PdSelectorAction: " + PdSelectorAction[this.action]);
            this.selectionItems = this.selectionItems!.concat(this.convertDeviceDataToSelectionDevice(getFilteredResponse.items));
            break;
          default:
            break;
        }

        this.lastAddedPage = getFilteredResponse.pageIndex;

        this.updateFilters(getFilteredResponse);

        this.action = PdSelectorAction.NoAction;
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

  updateFilters(getFilteredResponse: GetFilteredResponse): void {
    this.manufacturerFilterOpts = {
      options: new Array<FilterOption<string>>
    }

    if (this.selectedManufacturerOpts === undefined) {
      getFilteredResponse.options.manufacturers.forEach(man =>
        this.manufacturerFilterOpts?.options.push({ displayValue: man, isSelected: false, value: man })
      );
    }
    else {
      getFilteredResponse.options.manufacturers.forEach(man => {
        let isSelected = this.selectedManufacturerOpts!.includes(man);
        this.manufacturerFilterOpts?.options.push({ displayValue: man, isSelected: isSelected, value: man })
      }
      );
    }
  }

  showProtectiveDeviceSelector(): boolean {
    return this.selectionItems !== undefined && this.selectionItems !== null &&
      this.manufacturerFilterOpts !== undefined;
  }

  select(selectionDevice: SelectionDevice): void {
    let rating = selectionDevice.rating == -1 ? "Auto" : `${selectionDevice.rating} A`;
    console.log(`${selectionDevice.deviceData.manufacturer} - ${selectionDevice.deviceData.family} - ${selectionDevice.deviceData.type} - ${selectionDevice.deviceData.protection} - ${rating} was selected`);
  }

  isShowMoreButtonVisible(): boolean {
    return this.selectionItems!.length < this.totalItems!;
  }

  showMore(): void {
    this.action = PdSelectorAction.ShowMore;

    let getFilteredRequest = {
      regulation: Regulation.UkAmendment2,
      pageIndex: this.lastAddedPage! + 1,
      pageSize: 1000,
      manufacturers: this.selectedManufacturerOpts
    }
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
  }

  onManFilterUpdated(manFilterOpts: FilterOptions<string>): void {
    // console.log("Received Manufacturer filter options");
    // manFilterOpts.options.forEach(x =>
    //   console.log(`DisplayValue: ${x.displayValue}; Value: ${x.value}; IsSelected: ${x.isSelected}`)
    // );

    this.action = PdSelectorAction.ModifyFilter;

    this.lastAddedPage = 0;

    this.selectedManufacturerOpts = new Array<string>;
    manFilterOpts.options.forEach(x => {
      if (x.isSelected) {
        this.selectedManufacturerOpts!.push(x.value);
      }
    }
    );

    let getFilteredRequest = {
      regulation: Regulation.UkAmendment2,
      pageIndex: this.lastAddedPage,
      pageSize: 1000,
      manufacturers: this.selectedManufacturerOpts
    };
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
  }
}
