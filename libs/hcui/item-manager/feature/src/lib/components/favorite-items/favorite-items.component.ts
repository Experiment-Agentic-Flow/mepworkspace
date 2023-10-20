import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { StateService } from '../../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';
import { take, takeWhile } from 'rxjs/operators';
import { ActiveArea, AreaType, FavoritesService, ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { FavoriteItemsGridConfig } from './configuration/favorite-items-grid.config';
import { ActivatedRoute } from '@angular/router';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { FavoriteItemViewModel, FavoriteViewModel } from '@hcworkspace/hcui/item-manager/model';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';
import { BehaviorSubject, Subject } from 'rxjs';
import { FavoriteToolbarOptions } from '../../models/FavoriteToolbarOptions';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-favorite-items',
  templateUrl: './favorite-items.component.html',
  styleUrls: ['./favorite-items.component.scss'],
})
export class FavoriteItemsComponent implements OnInit, OnDestroy, ItemManagerChildComponent {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  itemSelected: EventEmitter<any>;
  @Output() close = new EventEmitter<boolean>();

  hasFavoriteItems = false;
  isDataLoaded;
  isAddItemPanelVisible;
  gridOptions: MEPGridOptions;
  selectedFavorite: FavoriteViewModel;
  selectedFavoriteItem: FavoriteItemViewModel;
  toolbarItems = [];
  contentSearchOptions = new ContentSearchOptions();
  menuItemDisabled$ = new BehaviorSubject(true);
  addItemsDisabled$ = new BehaviorSubject(true);
  activeArea: ActiveArea;

  improveFavoritesFeatureEnabled: boolean;
  showAssemblies$ = new BehaviorSubject(false);
  activeToolbarOption: FavoriteToolbarOptions;
  unsubscribe = new Subject<void>();
  selectedRows = new BehaviorSubject<FavoriteViewModel[]>([]);

  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private favoriteItemsGridConfig: FavoriteItemsGridConfig,
    private route: ActivatedRoute,
    private favoritesService: FavoritesService
  ) {
    this.activeArea = { id: '', isItemList: false, type: AreaType.FavoriteItems };
    this.configureGridOptions();
    this.clearSelectedItem(true);

    this.route.paramMap.subscribe((pMap) => {
      const favoriteId = pMap.get('id') || '';
      this.itemManagerFacade.loadFavorite(favoriteId);
    });

    this.itemManagerFacade.selectedFavorite$.pipe(takeUntil(this.unsubscribe)).subscribe((favorite) => {
      this.selectedFavorite = favorite;
      this.gridOptions.dataSource = favorite?.items;
      this.hasFavoriteItems = favorite?.items?.length > 0;
      if (favorite) {
        this.populateNavItems();
        this.addItemsDisabled$.next(this.selectedFavorite.isSeedData ?? false);
        this.showAssemblies$.next(
          this.selectedFavorite.industry === DiscriminatorIndustry.Electrical &&
            (this.selectedFavorite.region === 'US' || this.selectedFavorite.region === 'CA')
        );
      }
      this.isDataLoaded = true;
    });
  }

  ngOnInit(): void {
    this.isAddItemPanelVisible = false;
    this.contentSearchOptions.actions.addSearchItem.text = this.translocoService.translateObject(
      'itemManagerFeature.favorites.addToListButton'
    );

    this.stateService.favoriteItemsContentProviders$.pipe(take(1)).subscribe((providers) => {
      this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
    });

    this.stateService.improveFavoritesFeatureEnabled$.pipe(takeUntil(this.unsubscribe)).subscribe((isEnabled) => {
      this.improveFavoritesFeatureEnabled = isEnabled;
      if (!this.activeToolbarOption) {
        this.onActiveToolbarItemChange(FavoriteToolbarOptions.Library);
      }
    });
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemsAdded$.subscribe((item) => {
      this.favoritesService.addFavoriteListItemFromContentSearch(
        this.selectedFavorite.id,
        item,
        this.selectedFavorite.items.length
      );
    });
  }

  private configureGridOptions() {
    this.gridOptions = this.favoriteItemsGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.wordWrapEnabled = false;
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.elementAttr = { id: 'favoriteItemsGridToolbar' };
    this.gridOptions.noDataInfoGraphic = {
      imageSrc: 'assets/estimation/images/sad-faces.svg',
      message: this.translocoService.translate('itemManagerFeature.favorites.noFavoriteItemsMessage')
    };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteFavoriteItem',
        disableItem$: this.menuItemDisabled$,
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteItem();
        },
      },
      {
        ...defaultCreateToolbarItem,
        id: 'createFavoriteItem',
        text: this.translocoService.translate('itemManagerFeature.favorites.addItemsButton'),
        tooltipText: this.getCreateItemTooltip(),
        disableItem$: this.addItemsDisabled$,
        itemClicked: (action: MEPToolbarItem) => {
          this.addItem();
        },
      },
    ];

    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
  }

  onSelectionChanged(e) {
    this.selectedRows.next(e.selectedRowsData || []);
  }

  getCreateItemTooltip(): string {
    if (this.selectedFavorite?.isSeedData) {
      return this.translocoService.translate('itemManagerFeature.favorites.seed.disabledButton');
    }
    return null;
  }

  closePanel() {
    this.isAddItemPanelVisible = false;
    this.close.emit(true);
  }

  addItem() {
    this.isAddItemPanelVisible = true;
  }

  editItem() {
    throw new Error('Method not implemented.');
  }

  deleteItem() {
    this.itemManagerFacade.deleteFavoriteItem(this.selectedFavorite.id, this.selectedFavoriteItem.id);
    this.clearSelectedItem(true);
  }

  onSliderPanelClicked($event) {
    if ($event.target.id == 'favoriteItemsSearch') {
      this.closePanel();
    }
  }

  clearSelectedItem(internalCall = false) {
    // ItemManager component calls clearSelectedItem from a hostlistener (click add button, etc),
    // check for this to avoid duplicate calls to setSelectedItem()
    if (internalCall) {
      this.itemManagerFacade.setSelectedItem(undefined);
    }
    this.mepGrid?.dxGrid?.instance?.deselectAll();
    this.selectedFavoriteItem = null;
    this.menuItemDisabled$.next(true);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  onFavoriteItemSelected(selection) {
    this.itemManagerFacade.setSelectedItem(selection[0].id);
    this.selectedFavoriteItem = selection[0];
    this.menuItemDisabled$.next(this.selectedFavorite.isSeedData ?? false);
  }

  populateNavItems() {
    let crumbs = [];
    crumbs.push({
      name: this.translocoService.translate('itemManagerFeature.favorites.favoriteLists'),
      path: '/mycontent/favorites',
    });
    crumbs.push({
      name: this.selectedFavorite.name,
      path: '/mycontent/favorites/' + this.selectedFavorite.id,
    });
    this.itemManagerFacade.setBreadcrumbs(crumbs);
  }

  importFiles() {
    throw new Error('Method not implemented.');
  }

  onActiveToolbarItemChange(e) {
    this.activeToolbarOption = e;
  }
}
