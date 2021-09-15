import { Component, OnInit } from '@angular/core';
import { Catalog, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject } from 'rxjs';
import { take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TakeoffContentService } from '../../services/takeoff-content.service';
@Component({
  selector: 'mep-favorites-takeoff',
  templateUrl: './favorites-takeoff.component.html',
  styleUrls: ['./favorites-takeoff.component.scss'],
})
export class FavoritesTakeoffComponent implements OnInit {
  FAVORITES_PROVIDER_KEY = 'favorites';
  contentSearchOptions = new ContentSearchOptions();
  showAddTakeoffPanel$ = new BehaviorSubject(false);

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private takeoffContentService: TakeoffContentService
  ) {}

  ngOnInit() {
    this.contentSearchOptions.breadcrumbsEnabled = false;
    this.contentSearchOptions.actions.addSearchItem.text = this.translocoService.translateObject(
      'takeoff.addTakeoffButton'
    );
    this.stateService.favoritesContentProviders$.pipe(take(1)).subscribe((providers) => {
      this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
    });
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemAdded$
      .pipe(
        withLatestFrom(this.stateService.contentProviders$)
      )
      .subscribe(([addedItem, contentProviders]) => {
        let itemId;
        let itemProviderKey;
        if(addedItem.providerKey === this.FAVORITES_PROVIDER_KEY) {
          itemId = (addedItem.data as any).sourceId;
          itemProviderKey = this.getContentProviderKey(addedItem, contentProviders)
        }
        else {
          itemId = addedItem.data.id;
          itemProviderKey = addedItem.providerKey
        }
        
        this.takeoffContentService.prepareContentForTakeoff(itemId, itemProviderKey);
        this.showAddTakeoffPanel$.next(true);
      });
  }

  private getContentProviderKey(addedItem: any, contentProviders: ContentProvider[]): string {
    if (addedItem.providerKey === this.FAVORITES_PROVIDER_KEY) {
      switch (addedItem.data.source) {
        case Catalog.Assemblies:
          return 'assemblies';
        case Catalog.BuildingData:
          return 'building-data';
        case Catalog.ItemLibrary:
          return 'item-library';
        case Catalog.Luckins:
          return 'luckins-uk';
        case Catalog.LuckinsIGH:
          return 'luckins-igh';
        case Catalog.TopazNaElectrical:
          return contentProviders.find(
            (provider) =>
              provider.providerKey === 'topaz-electrical-us' || provider.providerKey === 'topaz-electrical-ca'
          ).providerKey;
      }
    } else {
      return addedItem.providerKey;
    }
  }

  onTakeoffAddItemOpenChange(isOpen: boolean) {
    if (!isOpen) {
      this.contentSearchOptions.api?.clearSelectedResults();
    }
    this.showAddTakeoffPanel$.next(isOpen);
  }
}
