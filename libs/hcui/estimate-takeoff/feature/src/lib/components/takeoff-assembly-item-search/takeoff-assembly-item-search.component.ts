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
import { BehaviorSubject, combineLatest, EMPTY, Observable } from 'rxjs';
import { map, switchMap, take, takeWhile, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import cloneDeep from 'lodash/cloneDeep';
import { ToastService } from '@hcworkspace/utils-common';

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
  @Output() addAssemblyItem = new EventEmitter<EstimateLineItem>();

  private activeToolbarItemSubject = new BehaviorSubject(ToolbarOptions.Search);
  activeToolbarItem$ = this.activeToolbarItemSubject.asObservable();
  shouldDeselectRow = new BehaviorSubject(false);
  contentSearchOptions = new ContentSearchOptions();
  isLengthCountAssembliesEnabled = false;
  activeDrawing = null;
  selectedEstimateId = null;

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private estimateItemService: EstimateLineItemService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.contentSearchOptions.actions.addSearchItem.text = this.translocoService.translate(
      'estimateTakeoff.assemblyItemSearch.add'
    );
    this.configureSearchProviders();
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.accessToken$])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([selectedEstimateId, accessToken]) => {
        this.selectedEstimateId = selectedEstimateId;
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

    this.stateService.isLengthCountAssembliesEnabled$
      .pipe(take(1))
      .subscribe((result) => (this.isLengthCountAssembliesEnabled = result));

    this.stateService.selectedDrawing$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((selectedDrawing) => (this.activeDrawing = selectedDrawing));

    this.stateService.selectedEstimateId$
      .pipe(takeWhile(() => this.isAlive))
      .subscribe((selectedEstimateId) => (this.selectedEstimateId = selectedEstimateId));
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
              contentProviders = this.stateService.assemblyFavoritesContentProviders$;
              break;
            case ToolbarOptions.Search:
              contentProviders = this.stateService.contentProviders$.pipe(
                map((providers) => providers.filter((provider) => provider.providerKey !== 'assemblies'))
              );
              break;
          }

          return contentProviders;
        })
      )
      .subscribe((providers) => {
        this.contentSearchOptions.providers = providers.map((provider) => provider.contentSearchConfig);
      });
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemAdded$
      .pipe(
        withLatestFrom(
          this.stateService.selectedEstimateId$,
          this.stateService.contentProviders$,
          this.stateService.selectedDrawing$,
          this.stateService.isLengthCountAssembliesEnabled$
        )
      )
      .subscribe(
        ([addedItem, selectedEstimateId, contentProviders, selectedDrawing, isLengthCountAssembliesEnabled]) => {
          const addedItemCasted = addedItem as any;
          const creationConfig: EstimateLineItemCreationConfig = {
            itemId:
              addedItem.providerKey === this.FAVORITES_PROVIDER_KEY ? addedItemCasted.data.sourceId : addedItem.data.id,
            estimateId: selectedEstimateId,
            contentProvider: this.getContentProvider(addedItem, contentProviders),
            drawingId: selectedDrawing?.id ?? selectedEstimateId,
            drawingName: selectedDrawing?.name,
          };
          this.isSpinnerVisible = true;

          if (isLengthCountAssembliesEnabled) {
            this.estimateItemService.getContentItemDetails(creationConfig).subscribe(
              (result) => {
                this.addAssemblyItem.emit(result);

                this.toastService.success(
                  this.translocoService.translate('estimateTakeoff.addItem.assemblyAddItemSuccess')
                );
                this.contentSearchOptions.api?.clearSelectedResults();
                this.isSpinnerVisible = false;
              },
              () => {
                this.toastService.error(
                  this.translocoService.translate('estimateTakeoff.addItem.assemblyAddItemFailure')
                );
                this.isSpinnerVisible = false;
              }
            );
          } else {
            this.estimateItemService.addAssemblyItem(creationConfig).subscribe(
              () => {
                this.toastService.success(
                  this.translocoService.translate('estimateTakeoff.addItem.assemblyAddItemSuccess')
                );
                this.contentSearchOptions.api?.clearSelectedResults();
                this.isSpinnerVisible = false;
              },
              () => {
                this.toastService.error(
                  this.translocoService.translate('estimateTakeoff.addItem.assemblyAddItemFailure')
                );
                this.isSpinnerVisible = false;
              }
            );
          }
        }
      );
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
    const selectedCustomItem: EstimateLineItem = cloneDeep(this.selectedCustomItems[0]);
    selectedCustomItem.id = Guid.create().toString();
    selectedCustomItem.quantity = 1;
    selectedCustomItem.laborTotal = 0;
    selectedCustomItem.netPrice = 0;
    selectedCustomItem.priceTotal = 0;
    selectedCustomItem.discountMultiplier = 1;
    selectedCustomItem.isAssembly = false;
    selectedCustomItem.drawingId = this.activeDrawing?.id ?? this.selectedEstimateId;
    selectedCustomItem.drawingName = this.activeDrawing?.name;

    if (this.isLengthCountAssembliesEnabled) {
      selectedCustomItem.assemblyItemFrequency = 1;
      selectedCustomItem.assemblyItemQuantity = 1;
      this.addAssemblyItem.emit(selectedCustomItem);
    } else {
      this.estimateTakeoffFacade.addAssemblyItem(selectedCustomItem);
    }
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
