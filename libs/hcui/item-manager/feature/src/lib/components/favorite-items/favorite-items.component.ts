import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '../../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';
import { take, takeWhile } from 'rxjs/operators';
import { FavoritesService, ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { MEPGridOptions, MEPToolbarItem } from '@hcworkspace/hcui/shared/ui';
import { FavoriteItemsGridConfig } from './configuration/favorite-items-grid.config';
import { ActivatedRoute } from '@angular/router';
import { FavoriteViewModel } from '@hcworkspace/data-models/estimate-models';



@Component({
  selector: 'mep-favorite-items',
  templateUrl: './favorite-items.component.html',
  styleUrls: ['./favorite-items.component.scss'],
})
export class FavoriteItemsComponent implements OnInit, OnDestroy {
  itemSelected: EventEmitter<any>;
  @Output() close = new EventEmitter<boolean>();

  isAlive = true;
  hasFavoriteItems = false;
  isDataLoaded;
  isAddItemPanelVisible;
  gridOptions: MEPGridOptions;
  selectedFavorite: FavoriteViewModel;

  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private contentSearchService: ContentSearchService,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private favoriteItemsGridConfig: FavoriteItemsGridConfig,
    private route: ActivatedRoute,
    private favoritesService: FavoritesService
  ) {

    this.configureGridOptions();
    this.setToolbarItems();
    
    this.route.paramMap.subscribe(pMap => {
      const favoriteId = pMap.get('id') || "";
      this.itemManagerFacade.loadFavorite(favoriteId);
    });

    this.itemManagerFacade.selectedFavorite$.pipe(
      takeWhile(() => this.isAlive),
    ).subscribe((favorite) => {
      this.selectedFavorite = favorite;
      this.gridOptions.dataSource = favorite?.items;
      this.hasFavoriteItems = favorite?.items?.length > 0;
      if(favorite){
        this.populateNavItems();
      }
    })
  }

  ngOnInit(): void {
    // TODO: set these after loading/processing favorite items
    this.isDataLoaded = true;
    this.isAddItemPanelVisible = false;

    const options = this.contentSearchService.options;
    options.actions.addSearchItem.text = this.translocoService.translateObject('itemManager.favorites.addToListButton');

    // Load search configuration for the content providers (this is necessary to render the search bar)
    this.stateService.favoriteItemsContentProviders$.pipe(take(1)).subscribe((providers) => {
      this.contentSearchService.addSearchProviders(providers.map((p) => p.contentSearchConfig));
    });

    this.contentSearchService.events.searchItemAdded$.pipe(
      takeWhile(() => this.isAlive)
    ).subscribe((item) => {      
      this.favoritesService.addFavoriteListItemFromContentSearch(this.selectedFavorite.id, item, this.selectedFavorite.items.length);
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

    this.gridOptions.onRowDblClick = this.onRowDblClick;
  }

  onRowDblClick = (e) => {
    //this.router.navigateByUrl(`/mycontent/favorites/${e.data.id}`);
  };

  setToolbarItems() {
    const toolbarItems = [
      {
        location: "after",
        template: "createAction",
        text: this.translocoService.translate('itemManager.favorites.addItemsButton')
      }
    ] as MEPToolbarItem[];
    this.itemManagerFacade.setToolbarItems(toolbarItems);
  }

  closePanel() {
    this.isAddItemPanelVisible = false;
    this.close.emit(true);
  }

  addItem() {
    this.isAddItemPanelVisible = true;
  }

  onSliderPanelClicked($event) {
    if ($event.target.id == "favoriteItemsSearch") {
      this.closePanel();
    }
  }

  clearSelectedItem() {
    this.itemManagerFacade.setSelectedItem(undefined);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }

  onFavoriteListSelected(e){
    //not implemented yet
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
}
