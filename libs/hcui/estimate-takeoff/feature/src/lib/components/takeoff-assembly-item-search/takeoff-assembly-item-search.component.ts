import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import {
  Catalog,
  ContentProvider,
  EstimateLineItem,
  EstimateLineItemCreationConfig,
} from '@hcworkspace/data-models/estimate-models';
import {
  EstimateLineItemService,
  EstimateTakeoffFacade,
  FilterOptions,
  RequestOptions,
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ToolbarOptions } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, combineLatest, EMPTY, Observable, Subject } from 'rxjs';
import { map, switchMap, takeWhile, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import * as _ from 'lodash';
import { ToastService } from '@hcworkspace/utils-common';
import { isDevMode } from '@angular/core';

@Component({
  selector: 'mep-takeoff-assembly-item-search',
  templateUrl: './takeoff-assembly-item-search.component.html',
  styleUrls: ['./takeoff-assembly-item-search.component.scss'],
})
export class TakeoffAssemblyItemSearchComponent implements OnInit {
  itemsDataSource: DataSource;
  selectedCustomItems: EstimateLineItem[] = [];
  isAlive = true;
  FAVORITES_PROVIDER_KEY = 'favorites';
  isSpinnerVisible = false;
  @Output() closeAssemblyItemSearch = new EventEmitter();

  private activeToolbarItemSubject = new BehaviorSubject(ToolbarOptions.Search);
  activeToolbarItem$ = this.activeToolbarItemSubject.asObservable();
  shouldDeselectRow = new BehaviorSubject(false);
  contentSearchOptions = new ContentSearchOptions();

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private estimateItemService: EstimateLineItemService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    if(isDevMode()) console.log("DEBUG: assembly item search init");

    this.contentSearchOptions.actions.addSearchItem.text = this.translocoService.translate(
      'estimateTakeoff.assemblyItemSearch.add'
    );
    this.configureSearchProviders();
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([selectedEstimateId, accessToken]) => {
        const filter: FilterOptions = {
          estimateId: selectedEstimateId,
          catalog: Catalog.Custom,
        };
        const requestOptions: RequestOptions = {
          authorizationToken: accessToken,
          filterOptions: filter,
        };
        this.itemsDataSource = this.estimateItemService.getDataSourceConfiguration(
          this.itemsDataSource,
          requestOptions
        );
      });
  }

  onCloseAssemblyItemSearch() {
    this.closeAssemblyItemSearch.emit();
  }

  onTakeoffToolbarItemClick(toolbarItem: ToolbarOptions) {
    this.activeToolbarItemSubject.next(toolbarItem);
    this.selectedCustomItems = [];
  }

  clickOnOutsideOfSliderPanel(event: MouseEvent) {
    if (event.currentTarget === event.target) {
      this.onCloseAssemblyItemSearch();
    }
  }

  private configureSearchProviders() {
    this.activeToolbarItem$
      .pipe(
        switchMap((activeToolbarItem) => {
          let contentProviders: Observable<ContentProvider[]> = EMPTY;

          switch (activeToolbarItem) {
            case ToolbarOptions.Favorites:
              contentProviders = this.stateService.assemblyAddItemFavoritesContentProviders$;
              break;
            case ToolbarOptions.Search:
              if(isDevMode()) console.log("DEBUG: loading providers for search");
              contentProviders = this.stateService.contentProviders$.pipe(
                map((providers) => providers.filter((provider) => provider.providerKey !== 'assemblies'))
              );
              break;
          }

          return contentProviders;
        })
      )
      .subscribe((providers) => {
        if(isDevMode()) console.log("DEBUG: search providers loaded");
        this.contentSearchOptions.providers = providers.map((provider) => provider.contentSearchConfig);
      });
  }

  onContentSearchReady(options: ContentSearchOptions) {
    if(isDevMode()) console.log("content search ready");
    options.api.events.searchItemAdded$
      .pipe(withLatestFrom(this.stateService.selectedEstimateId$, this.stateService.contentProviders$))
      .subscribe(([addedItem, selectedEstimateId, contentProviders]) => {
        const addedItemCasted = addedItem as any;
        const creationConfig: EstimateLineItemCreationConfig = {
          itemId:
            addedItem.providerKey === this.FAVORITES_PROVIDER_KEY ? addedItemCasted.data.sourceId : addedItem.data.id,
          estimateId: selectedEstimateId,
          contentProvider: this.getContentProvider(addedItem, contentProviders),
        };
        this.isSpinnerVisible = true;
        this.estimateItemService.addAssemblyItem(creationConfig).subscribe(
          (res) => {
            this.toastService.success(this.translocoService.translate('estimateTakeoff.addItem.assemblyAddItemSuccess'));
            this.contentSearchOptions.api?.clearSelectedResults();
            this.isSpinnerVisible = false;
          },
          (error) => {
            this.toastService.error(this.translocoService.translate('estimateTakeoff.addItem.assemblyAddItemFailure'));
            this.isSpinnerVisible = false;
          }
        );
      });
  }

  getContentProvider(addedItem: any, contentProviders: ContentProvider[]): ContentProvider {
    if (addedItem.providerKey === this.FAVORITES_PROVIDER_KEY) {
      switch (addedItem.data.source) {
        case Catalog.Assemblies:
          return contentProviders.find((provider) => provider.providerKey === 'assemblies');
        case Catalog.BuildingData:
          return contentProviders.find((provider) => provider.providerKey === 'building-data');
        case Catalog.ItemLibrary:
          return contentProviders.find((provider) => provider.providerKey === 'item-library');
        case Catalog.Luckins:
          return contentProviders.find((provider) => provider.providerKey === 'luckins-uk');
        case Catalog.LuckinsIGH:
          return contentProviders.find((provider) => provider.providerKey === 'luckins-igh');
        case Catalog.TopazNaElectrical:
          return contentProviders.find(
            (provider) =>
              provider.providerKey === 'topaz-electrical-us' || provider.providerKey === 'topaz-electrical-ca'
          );
      }
    } else {
      return contentProviders.find((provider) => provider.providerKey === addedItem.providerKey);
    }
  }

  addCustomItemToAssembly() {
    const selectedCustomItem = _.cloneDeep(this.selectedCustomItems[0]);
    selectedCustomItem.id = Guid.create().toString();
    selectedCustomItem.quantity = 1;
    selectedCustomItem.laborTotal = 0;
    selectedCustomItem.netPrice = 0;
    selectedCustomItem.priceTotal = 0;
    selectedCustomItem.discountMultiplier = 1;
    selectedCustomItem.isAssembly = false;
    this.estimateTakeoffFacade.addAssemblyItem(selectedCustomItem);
    this.toastService.success(this.translocoService.translate('estimateTakeoff.addItem.assemblyAddItemSuccess'));
    this.shouldDeselectRow.next(true);
  }

  get toolbarOptions() {
    return ToolbarOptions;
  }

  onCustomItemSelectionChanged(selectedItems: EstimateLineItem[]) {
    this.selectedCustomItems = selectedItems;
  }
  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
