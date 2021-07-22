import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '../../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';
import { take, takeWhile } from 'rxjs/operators';
import { FavoritesService, ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { 
  MEPGridComponent, 
  MEPGridOptions, 
} from '@hcworkspace/shared/user-interface/mep-grid';
import { 
  createToolbarItem, 
  defaultCreateToolbarItem, 
  defaultDeleteToolbarItem,   
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { FavoriteItemsGridConfig } from './configuration/favorite-items-grid.config';
import { ActivatedRoute } from '@angular/router';
import { FavoriteItemViewModel, FavoriteViewModel } from '@hcworkspace/data-models/estimate-models';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';

@Component({
  selector: 'mep-favorite-items',
  templateUrl: './favorite-items.component.html',
  styleUrls: ['./favorite-items.component.scss'],
})
export class FavoriteItemsComponent implements OnInit, OnDestroy, ItemManagerChildComponent {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  itemSelected: EventEmitter<any>;
  @Output() close = new EventEmitter<boolean>();

  isAlive = true;
  hasFavoriteItems = false;
  isDataLoaded;
  isAddItemPanelVisible;
  gridOptions: MEPGridOptions;
  selectedFavorite: FavoriteViewModel;
  selectedFavoriteItem: FavoriteItemViewModel;
  toolbarItems = [];
  contentSearchOptions = new ContentSearchOptions();

  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private favoriteItemsGridConfig: FavoriteItemsGridConfig,
    private route: ActivatedRoute,
    private favoritesService: FavoritesService
  ) {
    this.configureGridOptions();
    this.clearSelectedItem(true);

    this.route.paramMap.subscribe(pMap => {
      const favoriteId = pMap.get('id') || "";
      this.itemManagerFacade.loadFavorite(favoriteId);
    });

    this.itemManagerFacade.selectedFavorite$.pipe(takeWhile(() => this.isAlive)).subscribe((favorite) => {
      this.selectedFavorite = favorite;
      this.gridOptions.dataSource = favorite?.items;
      this.hasFavoriteItems = favorite?.items?.length > 0;
      if (favorite) {
        this.populateNavItems();
        this.setToolbarItems();
      }
      this.isDataLoaded = true;
    })
  }

  ngOnInit(): void {
    this.isAddItemPanelVisible = false;
    this.contentSearchOptions.actions.addSearchItem.text = this.translocoService.translateObject(
      'itemManager.favorites.addToListButton'
    );
    console.log('getting providers');
    this.stateService.favoriteItemsContentProviders$.pipe(take(1)).subscribe((providers) => {
      console.log('loaded providers', providers);
      this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
    });
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemAdded$.pipe().subscribe((item) => {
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
  }

  setToolbarItems() {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultDeleteToolbarItem,
        tooltipText: this.getRemoveItemTooltip(),
        options: {
          isSeedData: this.selectedFavorite?.isSeedData
        }
      }),
      createToolbarItem({
        ...defaultCreateToolbarItem,
        text: this.translocoService.translate('itemManager.favorites.addItemsButton'),
        tooltipText: this.getCreateItemTooltip(),
        options: {
          isSeedData: this.selectedFavorite?.isSeedData
        }
      })
    ] as MEPToolbarItem[];
    this.itemManagerFacade.setToolbarItems(this.toolbarItems);
  }

  getRemoveItemTooltip(): string {
    if(this.selectedFavorite?.isSeedData) {
      return this.translocoService.translate('itemManager.favorites.seed.disabledButton');
    }
    return this.translocoService.translate('toolbarTemplates.removeItemTooltip');
  }

  getCreateItemTooltip(): string {
    if(this.selectedFavorite?.isSeedData) {
      return this.translocoService.translate('itemManager.favorites.seed.disabledButton');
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
    if ( internalCall ) {
      this.itemManagerFacade.setSelectedItem(undefined);
    }
    this.mepGrid?.dxGrid?.instance?.deselectAll();
    this.selectedFavoriteItem = null;
    // ensure add button is clickable and buttons are enabled/disabled
    setTimeout(() => {
      this.setToolbarItems();
    }, 100);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  onFavoriteItemSelected(selection){
    this.itemManagerFacade.setSelectedItem(selection[0].id);
    this.selectedFavoriteItem = selection[0];
    this.setToolbarItems();
  }

  populateNavItems() {
    let crumbs = [];
    crumbs.push({
      name: this.translocoService.translate('itemManager.favoriteLists'),
      path: '/mycontent/favorites',
    });
    crumbs.push({
      name: this.selectedFavorite.name,
      path: '/mycontent/favorites/' + this.selectedFavorite.id,
    });
    this.itemManagerFacade.setBreadcrumbs(crumbs);
  }

  importFiles(){
    throw new Error('Method not implemented.');
  }
}
