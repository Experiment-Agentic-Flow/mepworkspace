import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import { Subscription } from 'rxjs';
import { SelectorFilterComponent } from '../../../../../../common/components/selector-filter/src/lib/selector-filter/selector-filter.component';
import { FilterOption, FilterOptions, NavigationServiceAction, Regulation } from '../../../../../../common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigationService';
import { setupTransloco } from '../../../../../../common/data-access/src/lib/transloco.helper';
import { DeviceData, DeviceUseCase, FilterResponseOption, GetFilteredRequest, GetFilteredResponse, PdSelectorAction, ProtectivedeviceFacade, SelectionDevice } from '../../../../../data-access/src/';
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

  typeFilterOpts: FilterOptions<string> | undefined;
  selectedTypeOpts: Array<string> | undefined;

  protectionFilterOpts: FilterOptions<string> | undefined;
  selectedProtectionOpts: Array<string> | undefined;

  private deviceUseCase: DeviceUseCase | null;

  constructor(private protectivedeviceFacade: ProtectivedeviceFacade, private router: Router, route: ActivatedRoute, translocoService: TranslocoService,
    private navigationService: ProtectivedeviceSelectorNavigationService) {
    let lang = route.snapshot.queryParamMap.get('lang') ?? translocoService.getActiveLang();
    setupTransloco(translocoService, lang);

    this.initialize();

    this.action = PdSelectorAction.Initialization;

    this.navigationService.action = NavigationServiceAction.Cancel;
    this.deviceUseCase = this.navigationService.deviceUseCase;
    this.navigationService.deviceUseCase = null;
  }

  ngOnInit(): void {
    let getFilteredRequest = {
      regulation: Regulation.UkAmendment2,
      pageIndex: 0,
      pageSize: 100,
      useCase: this.getUseCase()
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
          case PdSelectorAction.ClearFilters:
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

  anyFilterSelected(): boolean {
    return this.selectedCategoryOpts!.length !== 0 || this.selectedManufacturerOpts!.length !== 0 || this.selectedFamilyOpts!.length !== 0 || 
    this.selectedTypeOpts!.length !== 0 || this.selectedProtectionOpts!.length !== 0;
  }

  clearFilters(): void {
    if (this.anyFilterSelected()) {
      this.action = PdSelectorAction.ClearFilters;
      this.selectedCategoryOpts = [];
      this.selectedManufacturerOpts = [];
      this.selectedFamilyOpts = [];
      this.selectedTypeOpts = [];
      this.selectedProtectionOpts = [];

      let getFilteredRequest = {
        regulation: Regulation.UkAmendment2,
        pageIndex: 0,
        pageSize: 100,
        categories: this.selectedCategoryOpts,
        manufacturers: this.selectedManufacturerOpts,
        families: this.selectedFamilyOpts,
        types: this.selectedTypeOpts,
        protections: this.selectedProtectionOpts,
        useCase: this.getUseCase()
      };
      this.lastAddedPage = 0;
      console.log('%cDevelopment', 'background: black; color: Green');
      console.log(getFilteredRequest);
      this.protectivedeviceFacade.getFiltered(getFilteredRequest);
    }
  }

  convertDeviceDataToSelectionDevice(deviceDataItems: Array<DeviceData>): Array<SelectionDevice> {
    let selectionDeviceItems = new Array<SelectionDevice>;

    deviceDataItems.forEach(deviceDataItem => {
      let selectionDeviceRatings = new Array<number>;
      // Auto Rating is true when the value "-1" is used for the rating.
      selectionDeviceRatings.push(-1);
      selectionDeviceRatings = selectionDeviceRatings.concat(deviceDataItem.ratings!);

      let selectionDevice = {
        deviceData: deviceDataItem,
        // Auto Rating is true when the value "-1" is used for the rating.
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
  }

  updateFilter(selectedOpts: string[] | undefined, responseOpts: FilterResponseOption<string>[]): FilterOptions<string> {
    let filterOpts = {
      options: new Array<FilterOption<string>>
    }

    if (selectedOpts === undefined || selectedOpts.length === 0) {
      responseOpts.forEach(opt =>
        filterOpts.options.push({ displayValue: opt.value, isSelected: false, value: opt.value, count: opt.count })
      );
    }
    else {
      responseOpts.forEach(opt => {
        let isSelected = selectedOpts.includes(opt.value);
        filterOpts.options.push({ displayValue: opt.value, isSelected: isSelected, value: opt.value, count: opt.count })
      }
      );
    }

    return filterOpts;
  }

  showProtectiveDeviceSelector(): boolean {
    return this.selectionItems !== undefined && this.selectionItems !== null;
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
      useCase: this.getUseCase()
    };
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
  }

  onFilterUpdated(filterOpts: FilterOptions<string>, action: PdSelectorAction): void {
    this.action = action;

    this.lastAddedPage = 0;

    switch (this.action) {
      case PdSelectorAction.ModifyCategoryFilter:
        this.selectedCategoryOpts = this.updateSelectedOptions(filterOpts);
        break;
      case PdSelectorAction.ModifyManufacturerFilter:
        this.selectedManufacturerOpts = this.updateSelectedOptions(filterOpts);
        if (this.selectedManufacturerOpts.length === 0) {
          this.selectedFamilyOpts = new Array<string>();
          this.selectedTypeOpts = new Array<string>();
          this.selectedProtectionOpts = new Array<string>();
        }
        break;
      case PdSelectorAction.ModifyFamilyFilter:
        this.selectedFamilyOpts = this.updateSelectedOptions(filterOpts);
        if (this.selectedFamilyOpts.length === 0) {
          this.selectedTypeOpts = new Array<string>();
          this.selectedProtectionOpts = new Array<string>();
        }
        break;
      case PdSelectorAction.ModifyTypeFilter:
        this.selectedTypeOpts = this.updateSelectedOptions(filterOpts);
        if (this.selectedTypeOpts.length === 0) {
          this.selectedProtectionOpts = new Array<string>();
        }
        break;
      case PdSelectorAction.ModifyProtectionFilter:
        this.selectedProtectionOpts = this.updateSelectedOptions(filterOpts);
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
      useCase: this.getUseCase()
    };
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
  }

  private getUseCase(): DeviceUseCase | null {
    return this.deviceUseCase;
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

  select(selectionDevice: SelectionDevice): void {
    this.navigationService.action = NavigationServiceAction.Select;

    if (selectionDevice.deviceData.id !== null) {
      this.navigationService.deviceDataId = selectionDevice.deviceData.id;
    }
    this.navigationService.isAutoRating = selectionDevice.rating === -1;
    this.navigationService.rating = selectionDevice.rating;

    this.router.navigate([this.navigationService.deviceCallerPath]);
  }

  isCancelButtonVisible(): boolean {
    return this.navigationService.deviceCallerPath !== "";
  }

  cancel(): void {
    this.router.navigate([this.navigationService.deviceCallerPath]);
  }
}