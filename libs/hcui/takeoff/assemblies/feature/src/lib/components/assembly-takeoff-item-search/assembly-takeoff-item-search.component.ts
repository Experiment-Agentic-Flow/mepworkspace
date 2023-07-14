import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AssemblySearchItemsFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyContentItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

@Component({
  selector: 'mep-assembly-takeoff-item-search',
  templateUrl: './assembly-takeoff-item-search.component.html',
  styleUrls: ['./assembly-takeoff-item-search.component.scss'],
})
export class AssemblyTakeoffItemSearchComponent implements OnInit, OnDestroy {
  selectedCustomItems: EstimateLineItem[] = [];
  isAlive = true;
  FAVORITES_PROVIDER_KEY = 'favorites';
  isSpinnerVisible = false;
  unsubscribe$ = new Subject();

  @Output() closeAssemblyItemSearch = new EventEmitter();

  private activeToolbarItemSubject = new BehaviorSubject(ToolbarOptions.Search);
  activeToolbarItem$ = this.activeToolbarItemSubject.asObservable();
  shouldDeselectRow = new BehaviorSubject(false);
  libraryContentSearchOptions = new ContentSearchOptions();
  favoritesContentSearchOptions = new ContentSearchOptions();

  get toolbarOptions() {
    return ToolbarOptions;
  }

  constructor(
    private assemblySearchItemsFacade: AssemblySearchItemsFacade,
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
    private translocoService: TranslocoService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.libraryContentSearchOptions.actions.addSearchItem.text = this.translocoService.translate(
      'assembliesTakeoffFeature.assemblyItemSearch.add'
    );

    this.stateService.librarySearchProviderConfigs$.pipe(takeUntil(this.unsubscribe$)).subscribe((providers) => {
      this.libraryContentSearchOptions.providers = providers;
    });

    this.stateService.favoritesSearchProviderConfigs$.pipe(takeUntil(this.unsubscribe$)).subscribe((providers) => {
      this.favoritesContentSearchOptions.providers = providers;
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

  onLibraryContentSearchReady(options: ContentSearchOptions) {
    options?.api?.events.searchItemsAdded$.pipe(takeUntil(this.unsubscribe$)).subscribe((e) => {
      this.isSpinnerVisible = true; 
      const content = e.data[0] as any;
      const catalog = e.providerKey;
      this.assemblySearchItemsFacade.assemblyLibraryItemAdded(content.id, catalog);
      this.toastService.success(
        this.translocoService.translate('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
      );
      if (options && options.api && options.api.clearSelectedResults) // a guard needed for tests
        options.api.clearSelectedResults();
      this.isSpinnerVisible = false;
    });
  }

  onFavoritesContentSearchReady(options: ContentSearchOptions) {
    options?.api?.events.searchItemsAdded$.pipe(takeUntil(this.unsubscribe$)).subscribe((e) => {   
      this.isSpinnerVisible = true; 
      const content = e.data[0] as any;
      const itemId = content?.sourceId; // Not source.id, source.sourceId is the id of the item the favorite references
      const catalog = content?.source;  // The catalog of the favorite item
      this.assemblySearchItemsFacade.assemblyFavoriteItemAdded(itemId, catalog);
      this.toastService.success(
        this.translocoService.translate('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
      );
      if (options && options.api && options.api.clearSelectedResults) // a guard needed for tests
        options.api.clearSelectedResults();
      this.isSpinnerVisible = false;
    });
  }

  addCustomItemToAssembly() { 
    if (this.selectedCustomItems.length) {
      const customItem = this.selectedCustomItems[0]
      const assemblyCustomItem = {
        ...customItem,
        manufacturerName: customItem.manufacturer,
        size: customItem.sizeString,
        quantity: 1,
        materialName: customItem.material,
        laborHours: customItem.labor,
        assemblyItemFrequency: 1,
        totalQuantity: 0
      }
      this.assemblySearchItemsFacade.assemblyCustomItemAdded(<any>assemblyCustomItem as AssemblyContentItem);
    }
    this.toastService.success(
      this.translocoService.translate('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
    );
    this.shouldDeselectRow.next(true);
  }
  onCustomItemSelectionChanged(selectedItems: EstimateLineItem[]) {
    this.selectedCustomItems = selectedItems;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
