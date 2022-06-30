import { Component, Input, OnInit } from '@angular/core';
import { FavoriteViewModel } from '@hcworkspace/data-models/estimate-models';
import { FavoritesService } from '@hcworkspace/hcui/item-manager/data-access';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '../../application-services/state.service';
import { take, takeWhile } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { FavoriteToolbarOptions } from '../../models/FavoriteToolbarOptions';

@Component({
  selector: 'mep-add-favorite-items-panel',
  templateUrl: './add-favorite-items-panel.component.html',
  styleUrls: ['./add-favorite-items-panel.component.scss']
})
export class AddFavoriteItemsPanelComponent implements OnInit {

  @Input() selectedFavorite: FavoriteViewModel;
  @Input() activeFavoriteToolbarOption: FavoriteToolbarOptions;

  contentSearchOptions = new ContentSearchOptions();

    
  constructor(
    private favoritesService: FavoritesService,
    private stateService: StateService,
    private translocoService: TranslocoService,
  ) { }

  ngOnInit(): void {
    this.contentSearchOptions.actions.addSearchItem.text = this.translocoService.translateObject(
      'itemManager.favorites.addToListButton'
    );

    this.stateService.favoriteItemsContentProviders$.pipe(take(1)).subscribe((providers) => {
      this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
    });
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemAdded$.subscribe((item) => {
      this.favoritesService.addFavoriteListItemFromContentSearch(
        this.selectedFavorite.id,
        item,
        this.selectedFavorite.items.length
      );
    });
  }

  get favoriteToolbarOptionsType() {
    return FavoriteToolbarOptions;
  }
}
