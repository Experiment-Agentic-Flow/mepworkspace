import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnDestroy, OnInit, Output, input } from '@angular/core';
import { HcuiTakeoffCustomItemsFeatureModule } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { ContentSearchOptions, ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoModule } from '@jsverse/transloco';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AssemblyItemsFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { LibraryTakeoffSearchConfigFactoryService } from '../../services/library-takeoff-search-config-factory.service';
import { FavoriteListsSearchConfigFactoryService } from '../../services/favorite-lists-search-config-factory.service';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { HcuiTakeoffEstimateUiModule } from '@hcworkspace/takeoff/estimate/ui';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { AssembliesContentSearchConfigFactoryService } from '../../services/assemblies-content-search-config-factory.service';

@Component({
  selector: 'mep-assembly-item-search',
  templateUrl: './assembly-item-search.component.html',
  styleUrls: ['./assembly-item-search.component.scss'],
  providers: [AssemblyItemsFacade],
  imports: [
    CommonModule,
    TranslocoModule,
    SharedUserInterfaceMepSliderPanelModule,
    SharedContentUnifiedSearchFeatureModule,
    HcuiTakeoffEstimateUiModule,
    HcuiTakeoffCustomItemsFeatureModule,
  ],
  standalone: true,
})
export class AssemblyItemSearchComponent implements OnInit, OnDestroy {
  selectedCustomItems: EstimateLineItem[] = [];
  isAlive = true;
  isSpinnerVisible = false;
  unsubscribe$ = new Subject<void>();
  private readonly Items_Limit = 100;

  @Output() closeAssemblyItemSearch = new EventEmitter();

  private activeToolbarItemSubject = new BehaviorSubject(ToolbarOptions.Search);
  activeToolbarItem$ = this.activeToolbarItemSubject.asObservable();
  shouldDeselectRow = new BehaviorSubject(false);
  libraryContentSearchOptions = new ContentSearchOptions();
  favoritesContentSearchOptions = new ContentSearchOptions();
  assembliesContentSearchOptions = new ContentSearchOptions();
  assembliesProviderConfig$: Observable<ContentSearchProviderConfig[]>;

  get toolbarOptions() {
    return ToolbarOptions;
  }

  constructor(
    private assemblyItemsFacade: AssemblyItemsFacade,
    private libraryTakeoffSearchConfigFactoryService: LibraryTakeoffSearchConfigFactoryService,
    private favoriteListsSearchConfigFactoryService: FavoriteListsSearchConfigFactoryService,
    private assembliesContentSearchConfigFactoryService: AssembliesContentSearchConfigFactoryService,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private assemblyMapper: AssemblyMapperService,
    private authenticateApi: AuthenticateApi,
    private assembliesFacade: AssembliesFacade
  ) {}

  ngOnInit() {
    this.libraryContentSearchOptions.actions.addSearchItem.text = this.translocoService.translate(
      'assembliesTakeoffFeature.assemblyItemSearch.add'
    );
    this.libraryContentSearchOptions.search.rememberLastUsedProvider = true;
    this.libraryContentSearchOptions.search.lastUsedProviderLocalStorageKey = `last-used-provider-assemblyitems-library-${this.authenticateApi.userId()}`;

    this.assembliesContentSearchOptions.actions.addSearchItem.text = this.translocoService.translateObject(
      'assembliesTakeoffFeature.assemblyItemSearch.add'
    );
    this.assembliesContentSearchOptions.search.rememberLastUsedProvider = true;
    this.assembliesContentSearchOptions.search.lastUsedProviderLocalStorageKey = `last-used-provider-assembly-assemblies-${this.authenticateApi.userId()}`;
    this.assembliesContentSearchOptions.searchResults.pageSize = 50;

    this.libraryTakeoffSearchConfigFactoryService.librarySearchProviderConfigs$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((providers) => {
        this.libraryContentSearchOptions.providers = providers;
      });

    this.favoriteListsSearchConfigFactoryService.favoritesSearchProviderConfigs$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((providers) => {
        this.favoritesContentSearchOptions.providers = providers;
      });

    this.assembliesProviderConfig$ =
      this.assembliesContentSearchConfigFactoryService.assemblyLibrarySearchProviderConfigs$.pipe(take(1));
    this.assembliesProviderConfig$.pipe(take(1)).subscribe((providers) => {
      this.assembliesContentSearchOptions.providers.push(...providers);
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
      this.assemblyItemsFacade.libraryItemAdded(content.id, catalog);
      this.toastService.success(
        this.translocoService.translate('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
      );

      options.api.clearSelectedResults();
      this.isSpinnerVisible = false;
    });
  }

  onFavoritesContentSearchReady(options: ContentSearchOptions) {
    options?.api?.events.searchItemsAdded$.pipe(takeUntil(this.unsubscribe$)).subscribe((e) => {
      this.isSpinnerVisible = true;
      const content = e.data[0] as any;
      const itemId = content?.sourceIdentifier;
      const catalog = content?.source;
      this.assemblyItemsFacade.favoriteItemAdded(itemId, catalog);
      this.toastService.success(
        this.translocoService.translate('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
      );

      options.api.clearSelectedResults();
      this.isSpinnerVisible = false;
    });
  }

  addCustomItemToAssembly() {
    if (this.selectedCustomItems.length) {
      const assemblyCustomItem = this.assemblyMapper.mapLineItemToAssemblyItem(this.selectedCustomItems[0]);
      this.assemblyItemsFacade.customItemAdded(assemblyCustomItem);
    }
    this.toastService.success(
      this.translocoService.translate('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
    );
    this.shouldDeselectRow.next(true);
  }

  onCustomItemSelectionChanged(selectedItems: EstimateLineItem[]) {
    this.selectedCustomItems = selectedItems;
  }

  onAssembliesContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemsAdded$
      .pipe(withLatestFrom(this.assembliesFacade.assemblyItems$))
      .subscribe(([item, assemblyItems]) => {
        if (assemblyItems.length >= this.Items_Limit) {
          this.toastService.error(
            this.translocoService.translate('assemblies.assembliesContentSearch.addItemFailMessage', {
              limit: this.Items_Limit,
            })
          );
        } else {
          this.isSpinnerVisible = true;
          const catalog = item.providerKey;
          this.assemblyItemsFacade.libraryItemAdded(item.data[0].id, catalog);

          this.toastService.success(
            this.translocoService.translate('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
          );
        }
        options.api.clearSelectedResults();
        this.isSpinnerVisible = false;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
