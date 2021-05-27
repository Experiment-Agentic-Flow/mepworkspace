import { AfterViewInit, Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '../../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';
import { take, takeWhile } from 'rxjs/operators';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { MEPGridOptions, MEPToolbarItem } from '@hcworkspace/hcui/shared/ui';
import { FavouriteItemsGridConfig } from './configuration/favourite-items-grid.config';

@Component({
  selector: 'mep-favorite-items',
  templateUrl: './favorite-items.component.html',
  styleUrls: ['./favorite-items.component.scss'],
})
export class FavoriteItemsComponent implements OnInit, OnDestroy {
  itemSelected: EventEmitter<any>;
  @Output() close = new EventEmitter<boolean>();

  isAlive = true;
  hasFavouriteItems;
  isDataLoaded;
  isAddItemPanelVisible;
  gridOptions: MEPGridOptions;

  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private contentSearchService: ContentSearchService,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private favouriteItemsGridConfig: FavouriteItemsGridConfig,
  ) {

    this.configureGridOptions();
    this.setToolbarItems();
    
  }

  ngOnInit(): void {
    // TODO: set these after loading/processing favorite items
    this.hasFavouriteItems = false;
    this.isDataLoaded = true;
    this.isAddItemPanelVisible = false;

    const options = this.contentSearchService.options;
    options.actions.addSearchItem.text = this.translocoService.translateObject('itemManager.favorites.addToListButton');

    // Load search configuration for the content providers (this is necessary to render the search bar)
    this.stateService.contentProviders$.pipe(take(1)).subscribe((providers) => {
      this.contentSearchService.addSearchProviders(providers.map((p) => p.contentSearchConfig));
    });

    this.contentSearchService.events.searchItemAdded$.pipe(
      takeWhile(() => this.isAlive)
    ).subscribe(_ => console.log("added"));

    
    this.gridOptions.dataSource = [{
      id: "123456",
      sourceId: "78910",
      favoriteSource: "Topaz",
      sortOrder: 0,
      description: "Test item",
      manufacturer: "Neil elecs",
      catalogNumber: "test1234",
      itemType: "Pipes",
      size: "1*3*16"
    }]

    

  }

  private configureGridOptions() {
    this.gridOptions = this.favouriteItemsGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.wordWrapEnabled = false;
    this.gridOptions.hoverStateEnabled = true;

    this.gridOptions.onRowDblClick = this.onRowDblClick;
  }

  onRowDblClick = (e) => {
    //this.router.navigateByUrl(`/mycontent/takeofflists/${e.data.id}`);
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
}
