import { AfterViewInit, Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '../../application-services/state.service';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { MEPToolbarItem } from '@hcworkspace/hcui/shared/ui';

@Component({
  selector: 'mep-favorite-items',
  templateUrl: './favorite-items.component.html',
  styleUrls: ['./favorite-items.component.scss'],
})
export class FavoriteItemsComponent implements OnInit {
  itemSelected: EventEmitter<any>;
  @Output() close = new EventEmitter<boolean>();

  hasFavouriteItems;
  isDataLoaded;
  isAddItemPanelVisible;

  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private contentSearchService: ContentSearchService,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {}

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

    this.setToolbarItems();
  }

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
}
