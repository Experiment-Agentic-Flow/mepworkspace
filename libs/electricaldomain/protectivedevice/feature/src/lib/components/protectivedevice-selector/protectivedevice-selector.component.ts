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
import { FilterDictionary, DeviceData, GetFilteredRequest, GetFilteredResponse, PdSelectorAction, ProtectivedeviceFacade, SelectionDevice } from '../../../../../data-access/src/';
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

  categoryFilterOpts: FilterOptions<string> | undefined;
  selectedCategoryOpts: Array<string> | undefined;

  manufacturerFilterOpts: FilterOptions<string> | undefined;
  selectedManufacturerOpts: Array<string> | undefined;

  familyFilterOpts: FilterOptions<string> | undefined;
  selectedFamilyOpts: Array<string> | undefined;
  familiesByManufacturer: FilterDictionary | undefined;

  typeFilterOpts: FilterOptions<string> | undefined;
  selectedTypeOpts: Array<string> | undefined;
  typesByFamily: FilterDictionary | undefined;

  protectionFilterOpts: FilterOptions<string> | undefined;
  selectedProtectionOpts: Array<string> | undefined;
  protectionsByType: FilterDictionary | undefined;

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
      pageSize: 100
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
          case PdSelectorAction.ModifyCategoryFilter:  
          case PdSelectorAction.ModifyManufacturerFilter:
          case PdSelectorAction.ModifyFamilyFilter:
          case PdSelectorAction.ModifyTypeFilter:
          case PdSelectorAction.ModifyProtectionFilter:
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
    this.categoryFilterOpts = this.updateFilter(this.selectedCategoryOpts, getFilteredResponse.options.categories);
    this.manufacturerFilterOpts = this.updateFilter(this.selectedManufacturerOpts, getFilteredResponse.options.manufacturers);
    this.familyFilterOpts = this.updateFilter(this.selectedFamilyOpts, getFilteredResponse.options.families);
    this.typeFilterOpts = this.updateFilter(this.selectedTypeOpts, getFilteredResponse.options.types);
    this.protectionFilterOpts = this.updateFilter(this.selectedProtectionOpts, getFilteredResponse.options.protections);

    this.familiesByManufacturer = getFilteredResponse.options.familiesByManufacturer;
    this.typesByFamily = getFilteredResponse.options.typesByFamily;
    this.protectionsByType = getFilteredResponse.options.protectionsByType;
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
      categories: this.selectedCategoryOpts,
      manufacturers: this.selectedManufacturerOpts,
      families: this.selectedFamilyOpts,
      types: this.selectedTypeOpts,
      protections: this.selectedProtectionOpts,
    };
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
  }

  onFilterUpdated(filterOpts: FilterOptions<string>, action: PdSelectorAction): void {
    this.action = action;

    this.lastAddedPage = 0;

    switch (this.action) {
      case PdSelectorAction.ModifyCategoryFilter:
        this.onCategoryFilterUpdated(filterOpts);
        break;
      case PdSelectorAction.ModifyManufacturerFilter:
        this.onManufacturerFilterUpdated(filterOpts);
        break;
      case PdSelectorAction.ModifyFamilyFilter:
        this.onFamilyFilterUpdated(filterOpts);
        break;
      case PdSelectorAction.ModifyTypeFilter:
        this.onTypeFilterUpdated(filterOpts);
        break;
      case PdSelectorAction.ModifyProtectionFilter:
        this.onProtectionFilterUpdated(filterOpts);
        break;
      default:
        break;
    }

    let getFilteredRequest = {
      regulation: Regulation.UkAmendment2,
      pageIndex: this.lastAddedPage,
      pageSize: 100,
      categories: this.selectedCategoryOpts,
      manufacturers: this.selectedManufacturerOpts,
      families: this.selectedFamilyOpts,
      types: this.selectedTypeOpts,
      protections: this.selectedProtectionOpts,
    };
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
  }

  onCategoryFilterUpdated(categoryFilterOpts: FilterOptions<string>): void {
    this.selectedCategoryOpts = this.updateSelectedOptions(categoryFilterOpts);
    this.selectedManufacturerOpts = this.updateSelectedOptions(this.manufacturerFilterOpts!);
    this.selectedFamilyOpts = this.updateSelectedOptionsWithKey(this.familyFilterOpts!, this.familiesByManufacturer!, this.selectedManufacturerOpts!);
    this.selectedTypeOpts = this.updateSelectedOptionsWithKey(this.typeFilterOpts!, this.typesByFamily!, this.selectedFamilyOpts!);
    this.selectedProtectionOpts = this.updateSelectedOptionsWithKey(this.protectionFilterOpts!, this.protectionsByType!, this.selectedTypeOpts!);
  }

  onManufacturerFilterUpdated(manufacturerFilterOpts: FilterOptions<string>): void {
    this.selectedManufacturerOpts = this.updateSelectedOptions(manufacturerFilterOpts);

    this.selectedFamilyOpts = this.updateSelectedOptionsWithKey(this.familyFilterOpts!, this.familiesByManufacturer!, this.selectedManufacturerOpts!);
    this.selectedTypeOpts = this.updateSelectedOptionsWithKey(this.typeFilterOpts!, this.typesByFamily!, this.selectedFamilyOpts!);
    this.selectedProtectionOpts = this.updateSelectedOptionsWithKey(this.protectionFilterOpts!, this.protectionsByType!, this.selectedTypeOpts!);
  }

  updateSelectedOptions(filterOpts: FilterOptions<string>): Array<string> {
    let selectedOpts = new Array<string>;
    filterOpts.options.forEach(opt => {
      if (opt.isSelected) {
        selectedOpts.push(opt.value);
      }
    }
    );

    return selectedOpts;
  }

  updateSelectedOptionsWithKey(filterOpts: FilterOptions<string>, filterDictionary: FilterDictionary, selectedKeyOpts: string[]): Array<string> {
    let selectedOpts = new Array<string>;
    filterOpts.options.forEach(opt => {
      if (opt.isSelected) {
        let key = this.getKeyByContainsInValue(filterDictionary, opt.value);
        //console.log("key is:" + key);

        if (key != undefined && selectedKeyOpts.some(selectedKey => selectedKey === key)) {
          selectedOpts.push(opt.value);
        }
      }
    }
    );

    return selectedOpts;
  }

  getKeyByContainsInValue(filterDictionary: FilterDictionary, value: string): string | undefined {
    return Object.keys(filterDictionary).find(key => filterDictionary[key].find(item => item === value));
  }

  onFamilyFilterUpdated(familyFilterOpts: FilterOptions<string>): void {
    this.selectedFamilyOpts = this.updateSelectedOptions(familyFilterOpts);

    this.selectedTypeOpts = this.updateSelectedOptionsWithKey(this.typeFilterOpts!, this.typesByFamily!, this.selectedFamilyOpts!);
    this.selectedProtectionOpts = this.updateSelectedOptionsWithKey(this.protectionFilterOpts!, this.protectionsByType!, this.selectedTypeOpts!);
  }

  onTypeFilterUpdated(typeFilterOpts: FilterOptions<string>): void {
    this.selectedTypeOpts = this.updateSelectedOptions(typeFilterOpts);

    this.selectedProtectionOpts = this.updateSelectedOptionsWithKey(this.protectionFilterOpts!, this.protectionsByType!, this.selectedTypeOpts!);
  }

  onProtectionFilterUpdated(protectionFilterOpts: FilterOptions<string>): void {
    this.selectedProtectionOpts = this.updateSelectedOptions(protectionFilterOpts);
  }
}