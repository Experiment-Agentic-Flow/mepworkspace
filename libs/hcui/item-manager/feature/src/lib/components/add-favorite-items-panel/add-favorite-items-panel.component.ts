import { Component, Input, OnInit } from '@angular/core';
import { FavoriteViewModel } from '@hcworkspace/hcui/item-manager/model';
import { FavoritesService } from '@hcworkspace/hcui/item-manager/data-access';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { FavoriteToolbarOptions } from '../../models/FavoriteToolbarOptions';

@Component({
  selector: 'mep-add-favorite-items-panel',
  templateUrl: './add-favorite-items-panel.component.html',
  styleUrls: ['./add-favorite-items-panel.component.scss'],
})
export class AddFavoriteItemsPanelComponent implements OnInit {
  contentSearchOptions = new ContentSearchOptions();
  showLibrarySearch = false;
  showAssembliesSearch = false;

  @Input() selectedFavorite: FavoriteViewModel;

  _activeFavoriteToolbarOption: FavoriteToolbarOptions;
  @Input() set activeFavoriteToolbarOption(value: FavoriteToolbarOptions) {
    this._activeFavoriteToolbarOption = value;
    this.onActiveToolbarOptionChanged(value);
  }

  constructor(
    private favoritesService: FavoritesService,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.contentSearchOptions.actions.addSearchItem.text = this.translocoService.translateObject(
      'itemManagerFeature.favorites.addToListButton'
    );
  }

  onActiveToolbarOptionChanged(toolbarOption: FavoriteToolbarOptions) {
    switch (toolbarOption) {
      case FavoriteToolbarOptions.Library:
        this.stateService.favoriteItemsContentProviders$.pipe(take(1)).subscribe((providers) => {
          this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
          this.showLibrarySearch = providers.length > 0;
        });
        break;
      case FavoriteToolbarOptions.Assemblies:
        this.stateService.assembliesContentProviders$.pipe(take(1)).subscribe((providers) => {
          this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
          this.showAssembliesSearch = providers.length > 0;
        });
        break;
    }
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

  get favoriteToolbarOptionsType() {
    return FavoriteToolbarOptions;
  }
}
