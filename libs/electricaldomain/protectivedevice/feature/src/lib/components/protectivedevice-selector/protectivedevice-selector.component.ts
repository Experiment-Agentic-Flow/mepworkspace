import { CommonModule } from '@angular/common';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  LOCALE_ID,
  OnDestroy,
  OnInit,
  signal,
  Signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@jsverse/transloco';
import {
  getClientApplicationName,
  getDeviceUITypeName,
} from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { Subscription } from 'rxjs';
import { SelectorFilterComponent } from '../../../../../../common/components/selector-filter/src/lib/selector-filter/selector-filter.component';
import {
  EVENT_ED_PD_EDITOR,
  EVENT_ED_PD_SELECTOR,
  noExternalNavRequired,
} from '../../../../../../common/data-access/src/lib/common.constants';
import {
  DefaultRegulation,
  DeviceDataId,
  DeviceUseCase,
  FilterOption,
  FilterOptions,
  NavigationServiceAction,
  Regulation,
  qpRegulation,
} from '../../../../../../common/data-access/src/lib/common.models';
import { LocaleService } from '../../../../../../common/data-access/src/lib/i18n/locale.service';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { setupTransloco } from '../../../../../../common/data-access/src/lib/transloco.helper';
import {
  DeviceData,
  FilterResponseOption,
  GetDeviceRequest,
  GetFilteredRequest,
  GetFilteredResponse,
  PdSelectorAction,
  ProtectivedeviceFacade,
  SelectionDevice,
} from '../../../../../data-access/src/';
import { ROUTE_PATTERNS } from '../../../../../data-access/src/lib/+state/protectivedevice.helper';
import { loader } from '../../transloco.scope';
import { DxLoadPanelModule } from 'devextreme-angular/ui/load-panel';

@Component({
  selector: 'mep-protectivedevice-selector',
  imports: [
    CommonModule,
    FormsModule,
    MatSelectModule,
    MatToolbarModule,
    TranslocoDirective,
    SelectorFilterComponent,
    DxLoadPanelModule,
  ],
  templateUrl: './protectivedevice-selector.component.html',
  styleUrls: ['./protectivedevice-selector.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    provideTranslocoScope({
      scope: 'pd',
      loader: loader,
    }),
    LocaleService,
    {
      provide: LOCALE_ID,
      useFactory: (localeService: LocaleService) => localeService.getLocale(),
      deps: [LocaleService],
    },
  ],
})
export class ProtectivedeviceSelectorComponent implements OnInit, OnDestroy {
  subscriptions: Subscription[] = [];

  currentlySelectedDevice: SelectionDevice | null | undefined;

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
  private regulation: Regulation;
  private returnPathQueryParams: Params;
  private static readonly CONTEXT_TYPE_MAP: Record<string, string> = {
    cable: 'Cable',
    db: 'Distribution Board',
    supply: 'Supply',
    combination: 'Combination',
    ocpd: 'OCPD',
    addonrcd: 'RCD',
    addonafdd: 'AFDD',
  };

  isLayoutListMode: boolean = true;

  isInputEnabledSignal: Signal<boolean>;
  isLoadingSignal = signal(true);

  constructor(
    private protectivedeviceFacade: ProtectivedeviceFacade,
    private router: Router,
    private route: ActivatedRoute,
    private translocoService: TranslocoService,
    private navigationService: ProtectivedeviceSelectorNavigationService,
    private aptrinsicService: AptrinsicService,
    private uiConfigReaderService: UiConfigReaderService
  ) {
    let lang = route.snapshot.queryParamMap.get('lang') ?? translocoService.getActiveLang();
    setupTransloco(translocoService, lang);

    this.regulation = DefaultRegulation;
    this.initializeRegulation(Number.parseInt(route.snapshot.queryParamMap.get(qpRegulation) ?? '-1'));

    this.returnPathQueryParams = { ...route.snapshot.queryParams, [qpRegulation]: undefined };

    this.initialize();

    this.action = PdSelectorAction.Initialization;

    // If the action is not 'Reload', set it to 'Cancel' to avoid reloading unnecessarily.
    if (this.navigationService.action !== NavigationServiceAction.Reload) {
      this.navigationService.action = NavigationServiceAction.Cancel;
    }

    this.deviceUseCase = this.navigationService.deviceUseCase;
    this.navigationService.deviceUseCase = null;

    this.isInputEnabledSignal = protectivedeviceFacade.inputEnabledSignal;
  }

  initializeRegulation(regInt: number) {
    let regConverted = regInt as Regulation;
    if (regConverted !== undefined) {
      this.regulation = regConverted;
    }
  }

  ngOnInit(): void {
    this.isLoadingSignal.set(true);
    let getFilteredRequest = {
      regulation: this.regulation,
      pageIndex: 0,
      pageSize: 100,
      useCase: this.getUseCase(),
    } as GetFilteredRequest;
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);

    if (this.navigationService.selectedDevice !== undefined && this.navigationService.selectedDevice !== null) {
      let deviceId = {
        manufacturer: this.navigationService.selectedDevice.protectiveDeviceType?.pdKey?.manufacturer,
        family: this.navigationService.selectedDevice.protectiveDeviceType?.pdKey?.family,
        type: this.navigationService.selectedDevice.protectiveDeviceType?.pdKey?.type,
        protection: this.navigationService.selectedDevice.protectiveDeviceType?.pdKey?.protection,
      } as DeviceDataId;

      let getDeviceRequest = {
        regulation: this.regulation,
        id: deviceId,
      } as GetDeviceRequest;
      this.protectivedeviceFacade.getCurrentlySelectedDevice(getDeviceRequest);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  initialize(): void {
    let subscription0$ = this.protectivedeviceFacade.getCurrentlySelectedDevice$
      .pipe()
      .subscribe((currentlySelectedDeviceResponse) => {
        if (currentlySelectedDeviceResponse !== null && currentlySelectedDeviceResponse !== undefined) {
          let currentlySelectedDeviceRatings = new Array<number>();
          // Auto Rating is true when the value "-1" is used for the rating.
          currentlySelectedDeviceRatings.push(-1);
          currentlySelectedDeviceRatings = currentlySelectedDeviceRatings.concat(
            currentlySelectedDeviceResponse!.ratings!
          );

          this.currentlySelectedDevice = {
            deviceData: currentlySelectedDeviceResponse!,
            rating: this.navigationService.selectedDevice?.rating!,
            ratings: currentlySelectedDeviceRatings!,
          };
        }
      });

    this.subscriptions.push(subscription0$);

    let subscription1$ = this.protectivedeviceFacade.getFilteredResponse$.pipe().subscribe({
      next: (getFilteredResponse) => {
        if (getFilteredResponse !== null && getFilteredResponse !== undefined) {
          this.isLoadingSignal.set(false);
          this.totalItems = getFilteredResponse.totalItems;

          switch (this.action) {
            case PdSelectorAction.Initialization:
            case PdSelectorAction.ModifyCategoryFilter:
            case PdSelectorAction.ModifyManufacturerFilter:
            case PdSelectorAction.ModifyFamilyFilter:
            case PdSelectorAction.ModifyTypeFilter:
            case PdSelectorAction.ModifyProtectionFilter:
            case PdSelectorAction.ClearFilters:
              console.log('PdSelectorAction: ' + PdSelectorAction[this.action]);
              this.selectionItems = this.convertDeviceDataToSelectionDevice(getFilteredResponse.items);
              break;
            case PdSelectorAction.ShowMore:
              console.log('PdSelectorAction: ' + PdSelectorAction[this.action]);
              this.selectionItems = this.selectionItems!.concat(
                this.convertDeviceDataToSelectionDevice(getFilteredResponse.items)
              );
              break;
            default:
              break;
          }

          this.lastAddedPage = getFilteredResponse.pageIndex;

          this.updateFilters(getFilteredResponse);

          this.action = PdSelectorAction.NoAction;
        }
      },
      error: () => {
        this.isLoadingSignal.set(false);
      },
    });

    this.subscriptions.push(subscription1$);
  }

  anyFilterSelected(): boolean {
    return (
      (this.selectedCategoryOpts !== undefined && this.selectedCategoryOpts!.length > 0) ||
      (this.selectedManufacturerOpts !== undefined && this.selectedManufacturerOpts!.length > 0) ||
      (this.selectedFamilyOpts !== undefined && this.selectedFamilyOpts!.length > 0) ||
      (this.selectedTypeOpts !== undefined && this.selectedTypeOpts!.length > 0) ||
      (this.selectedProtectionOpts !== undefined && this.selectedProtectionOpts!.length > 0)
    );
  }

  clearFilters(): void {
    if (this.anyFilterSelected()) {
      this.action = PdSelectorAction.ClearFilters;
      this.lastAddedPage = 0;
      this.selectedCategoryOpts = [];
      this.selectedManufacturerOpts = [];
      this.selectedFamilyOpts = [];
      this.selectedTypeOpts = [];
      this.selectedProtectionOpts = [];

      let getFilteredRequest = {
        regulation: this.regulation,
        pageIndex: 0,
        pageSize: 100,
        useCase: this.getUseCase(),
      } as GetFilteredRequest;
      this.protectivedeviceFacade.getFiltered(getFilteredRequest);
    }
  }

  convertDeviceDataToSelectionDevice(deviceDataItems: Array<DeviceData>): Array<SelectionDevice> {
    let selectionDeviceItems = new Array<SelectionDevice>();

    deviceDataItems.forEach((deviceDataItem) => {
      let selectionDeviceRatings = new Array<number>();
      // Auto Rating is true when the value "-1" is used for the rating.
      selectionDeviceRatings.push(-1);
      selectionDeviceRatings = selectionDeviceRatings.concat(deviceDataItem.ratings!);

      let selectionDevice = {
        deviceData: deviceDataItem,
        // Auto Rating is true when the value "-1" is used for the rating.
        rating: -1,
        ratings: selectionDeviceRatings,
      };

      selectionDeviceItems.push(selectionDevice);
    });

    return selectionDeviceItems;
  }

  updateFilters(getFilteredResponse: GetFilteredResponse): void {
    this.categoryFilterOpts = this.updateFilter(this.selectedCategoryOpts, getFilteredResponse.options.categories);
    this.manufacturerFilterOpts = this.updateFilter(
      this.selectedManufacturerOpts,
      getFilteredResponse.options.manufacturers
    );
    this.familyFilterOpts = this.updateFilter(this.selectedFamilyOpts, getFilteredResponse.options.families);
    this.typeFilterOpts = this.updateFilter(this.selectedTypeOpts, getFilteredResponse.options.types);
    this.protectionFilterOpts = this.updateFilter(this.selectedProtectionOpts, getFilteredResponse.options.protections);
  }

  updateFilter(
    selectedOpts: string[] | undefined,
    responseOpts: FilterResponseOption<string>[]
  ): FilterOptions<string> {
    let filterOpts = {
      options: new Array<FilterOption<string>>(),
    };

    if (selectedOpts === undefined || selectedOpts.length === 0) {
      responseOpts.forEach((opt) =>
        filterOpts.options.push({ displayValue: opt.value, isSelected: false, value: opt.value, count: opt.count })
      );
    } else {
      responseOpts.forEach((opt) => {
        let isSelected = selectedOpts.includes(opt.value);
        filterOpts.options.push({
          displayValue: opt.value,
          isSelected: isSelected,
          value: opt.value,
          count: opt.count,
        });
      });
    }

    return filterOpts;
  }

  getRatingDisplayValue(rating: number): string {
    if (this.currentlySelectedDevice !== undefined && this.currentlySelectedDevice !== null) {
      if (rating === -1 || !this.currentlySelectedDevice!.ratings!.includes(rating)) {
        return this.translocoService.translate('pd.general.auto');
      }
      if (this.currentlySelectedDevice?.ratings?.includes(rating)) {
        return rating.toLocaleString(undefined, { useGrouping: true });
      }
    }
    return this.translocoService.translate('pd.general.auto');
  }

  showProtectiveDeviceSelector(): boolean {
    return this.selectionItems !== undefined && this.selectionItems !== null;
  }

  isSelectedItemVisible(): boolean {
    return this.currentlySelectedDevice !== undefined && this.currentlySelectedDevice !== null;
  }

  isShowMoreButtonVisible(): boolean {
    return this.selectionItems!.length < this.totalItems!;
  }

  showMore(): void {
    this.action = PdSelectorAction.ShowMore;

    let getFilteredRequest = {
      regulation: this.regulation,
      pageIndex: this.lastAddedPage! + 1,
      pageSize: 100,
      categories: this.selectedCategoryOpts,
      manufacturers: this.selectedManufacturerOpts,
      families: this.selectedFamilyOpts,
      types: this.selectedTypeOpts,
      protections: this.selectedProtectionOpts,
      useCase: this.getUseCase(),
    };
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
    this.aptrinsicService.aptrinsicTrack(EVENT_ED_PD_SELECTOR, {
      ShowMoreButtonClicked: 'Clicked',
    });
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
      regulation: this.regulation,
      pageIndex: this.lastAddedPage,
      pageSize: 100,
      categories: this.selectedCategoryOpts,
      manufacturers: this.selectedManufacturerOpts,
      families: this.selectedFamilyOpts,
      types: this.selectedTypeOpts,
      protections: this.selectedProtectionOpts,
      useCase: this.getUseCase(),
    };
    this.protectivedeviceFacade.getFiltered(getFilteredRequest);
  }

  private getUseCase(): DeviceUseCase | null {
    return this.deviceUseCase;
  }

  updateSelectedOptions(filterOpts: FilterOptions<string>): Array<string> {
    let selectedOpts = new Array<string>();
    filterOpts.options.forEach((opt) => {
      if (opt.isSelected) {
        selectedOpts.push(opt.value);
      }
    });

    return selectedOpts;
  }

  select(selectionDevice: SelectionDevice): void {
    let componentId: string | undefined;
    let context: string | null | undefined;

    this.navigationService.action = NavigationServiceAction.Select;
    this.navigationService.deviceData = selectionDevice.deviceData;

    if (selectionDevice.deviceData.id !== null) {
      this.navigationService.deviceDataId = selectionDevice.deviceData.id;
    }
    this.navigationService.isAutoRating = selectionDevice.rating === -1;
    this.navigationService.rating = selectionDevice.rating;
    this.navigationService.hasRcd = selectionDevice.deviceData.hasRcd;
    this.navigationService.hasAfdd = selectionDevice.deviceData.hasAfdd;

    const path = this.navigationService.deviceCallerPath;
    ({ context, componentId } = this.extractComponentIdAndContext(path));

    const previousRating = this.navigationService.selectedDevice?.rating;
    const currentRating = selectionDevice.rating;
    const aptrinsicObject = {
      AppName: getClientApplicationName(this.uiConfigReaderService.getClientConfiguration()),
      TriggeredFrom: context,
      ComponentId: componentId ?? 'UNKNOWN',
      ComponentType: 'Protective Device',
      OldRating: previousRating === undefined || previousRating === -1 ? 'Auto' : previousRating.toString() + ' A',
      NewRating: currentRating === -1 ? 'Auto' : currentRating.toString() + ' A',
      Manufacturer: selectionDevice.deviceData.manufacturer,
      Family: selectionDevice.deviceData.family,
      DeviceType: selectionDevice.deviceData.type,
      Protection: selectionDevice.deviceData.protection,
      DeviceUIType: getDeviceUITypeName(this.navigationService.deviceType),
      SelectedButtonClicked: 'Clicked',
    };
    this.aptrinsicService.aptrinsicTrack(EVENT_ED_PD_SELECTOR, aptrinsicObject);

    this.router.navigate([this.navigationService.deviceCallerPath], {
      queryParams: this.returnPathQueryParams,
      state: { [noExternalNavRequired]: true },
    });
  }

  isCancelButtonVisible(): boolean {
    return this.navigationService.deviceCallerPath !== '';
  }

  cancel(): void {
    this.router.navigate([this.navigationService.deviceCallerPath], {
      queryParams: this.returnPathQueryParams,
      state: { [noExternalNavRequired]: true },
    });
    this.aptrinsicService.aptrinsicTrack(EVENT_ED_PD_EDITOR, {
      BackButtonClicked: 'Clicked',
    });
  }

  setListLayout(): void {
    this.isLayoutListMode = true;
    this.aptrinsicService.aptrinsicTrack(EVENT_ED_PD_SELECTOR, {
      ShowList: true,
    });
  }

  setGridLayout(): void {
    this.isLayoutListMode = false;
    this.aptrinsicService.aptrinsicTrack(EVENT_ED_PD_SELECTOR, {
      ShowList: false,
    });
  }

  private extractComponentIdAndContext(path: string): { context: string | null; componentId: string | undefined } {
    let context: string | null = null;
    let componentId: string | undefined;

    for (const pattern of ROUTE_PATTERNS) {
      const match = path.match(pattern.regex);
      if (match) {
        context = this.buildContext(path);
        componentId = match[2];
        break;
      }
    }
    return { context, componentId };
  }

  private buildContext(path: string): string | null {
    const pathSegments = path.split('/').filter(Boolean);
    const typeKey = pathSegments[0] === 'pd' ? pathSegments[1] : pathSegments[0];
    const contextType = ProtectivedeviceSelectorComponent.CONTEXT_TYPE_MAP[typeKey];
    return contextType ? `Select command has been called for Protective Device (${contextType})` : null;
  }

  onRatingChanged(rating: number): void {
    const aptrinsicObject = {
      SelectedRating: rating === -1 ? 'Auto' : rating.toString() + ' A',
    };
    this.aptrinsicService.aptrinsicTrack(EVENT_ED_PD_SELECTOR, aptrinsicObject);
  }
}
