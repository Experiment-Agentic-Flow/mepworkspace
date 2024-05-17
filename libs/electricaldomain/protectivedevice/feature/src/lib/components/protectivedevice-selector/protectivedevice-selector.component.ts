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
import { DeviceData, FamiliesByManufacturer, GetFilteredRequest, GetFilteredResponse, PdSelectorAction, ProtectivedeviceFacade, SelectionDevice } from '../../../../../data-access/src/';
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
  PdSelectorAction = PdSelectorAction;

  manufacturerFilterOpts: FilterOptions<string> | undefined;
  selectedManufacturerOpts: Array<string> | undefined;

  familyFilterOpts: FilterOptions<string> | undefined;
  selectedFamilyOpts: Array<string> | undefined;
  familiesByManufacturer: FamiliesByManufacturer | undefined;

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
      pageSize: 100,
      manufacturers: this.selectedManufacturerOpts
    } as GetFilteredRequest;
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
          case PdSelectorAction.ModifyManufacturerFilter:
          case PdSelectorAction.ModifyFamilyFilter:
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
    this.manufacturerFilterOpts = this.updateFilter(this.selectedManufacturerOpts, getFilteredResponse.options.manufacturers);
    this.familyFilterOpts = this.updateFilter(this.selectedFamilyOpts, getFilteredResponse.options.families);

    this.familiesByManufacturer = getFilteredResponse.options.familiesByManufacturer;
  }

  updateFilter(selectedOpts: string[] | undefined, responseOpts: string[]): FilterOptions<string> {
    let filterOpts = {
      options: new Array<FilterOption<string>>
    }

    if (selectedOpts === undefined) {
      responseOpts.forEach(opt =>
        filterOpts.options.push({ displayValue: opt, isSelected: false, value: opt })
      );
    }
    else {
      responseOpts.forEach(opt => {
        let isSelected = selectedOpts.includes(opt);
        filterOpts.options.push({ displayValue: opt, isSelected: isSelected, value: opt })
      }
      );
    }

    return filterOpts;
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
    this.action = PdSelectorAction.ShowMore;

    let getFilteredRequest = {
      regulation: Regulation.UkAmendment2,
      pageIndex: this.lastAddedPage! + 1,
      pageSize: 100,
      manufacturers: this.selectedManufacturerOpts,
      families: this.selectedFamilyOpts
    } as GetFilteredRequest;
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
  }

  onFilterUpdated(filterOpts: FilterOptions<string>, action: PdSelectorAction): void {
    this.action = action;

    this.lastAddedPage = 0;

    switch (this.action) {
      case PdSelectorAction.ModifyManufacturerFilter:
        this.onManFilterUpdated(filterOpts);
        break;
      case PdSelectorAction.ModifyFamilyFilter:
        this.onFamilyFilterUpdated(filterOpts);
        break;
      default:
        break;
    }

    let getFilteredRequest = {
      regulation: Regulation.UkAmendment2,
      pageIndex: this.lastAddedPage,
      pageSize: 100,
      manufacturers: this.selectedManufacturerOpts,
      families: this.selectedFamilyOpts
    } as GetFilteredRequest;
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
  }

  onManFilterUpdated(filterOpts: FilterOptions<string>): void {
    this.selectedManufacturerOpts = new Array<string>;
    filterOpts.options.forEach(x => {
      if (x.isSelected) {
        this.selectedManufacturerOpts!.push(x.value);
      }
    }
    );

    this.selectedFamilyOpts = new Array<string>;
    this.familyFilterOpts!.options.forEach(x => {
      if (x.isSelected) {
        let manKey = this.getKeyByContainsInValue(this.familiesByManufacturer!, x.displayValue);
        console.log("manKey is:" + manKey);

        if (manKey != undefined && filterOpts.options.some(opt => opt.isSelected && opt.displayValue === manKey)) {
          this.selectedFamilyOpts!.push(x.value);
        }
      }
    }
    );
  }

  getKeyByContainsInValue(object: FamiliesByManufacturer, value: string): string | undefined {
    return Object.keys(object).find(key => object[key].find(item => item === value));
  }

  onFamilyFilterUpdated(filterOpts: FilterOptions<string>): void {
    this.selectedFamilyOpts = new Array<string>;
    filterOpts.options.forEach(x => {
      if (x.isSelected) {
        this.selectedFamilyOpts!.push(x.value);
      }
    }
    );
  }
}
