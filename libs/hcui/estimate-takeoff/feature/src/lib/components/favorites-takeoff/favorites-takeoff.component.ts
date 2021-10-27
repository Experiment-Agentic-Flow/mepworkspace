import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Catalog, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject } from 'rxjs';
import { take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TakeoffContentService } from '../../services/takeoff-content.service';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
} from '../takeoff-add-item/takeoff-add-item-event-args.model';

@Component({
  selector: 'mep-favorites-takeoff',
  templateUrl: './favorites-takeoff.component.html',
  styleUrls: ['./favorites-takeoff.component.scss'],
})
export class FavoritesTakeoffComponent implements OnInit {
  @Input() alwaysShowClearButtonOnQuantity = false;
  @Input() annotationGroupId: string;
  @Input() panelHeight = 'calc(100vh - 96px)';

  @Output() takeoffItemComponentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  @Output() takeoffItemOpenChange = new EventEmitter<boolean>();
  @Output() takeoffItemMeasureTypeChanged = new EventEmitter<TakeoffAddItemMeasureTypeEventArgs>();
  @Output() takeoffItemQuantityCleared = new EventEmitter<TakeoffAddItemQuantityClearedEventArgs>();
  @Output() takeoffItemCommitted = new EventEmitter();
  @Output() takeoffItemCancelled = new EventEmitter();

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
      .pipe(withLatestFrom(this.stateService.contentProviders$))
      .subscribe(([addedItem, contentProviders]) => {
        let itemId;
        let itemProviderKey;
        if (addedItem.providerKey === this.FAVORITES_PROVIDER_KEY) {
          itemId = (addedItem.data as any).sourceId;
          itemProviderKey = this.getContentProviderKey(addedItem, contentProviders);
        } else {
          itemId = addedItem.data.id;
          itemProviderKey = addedItem.providerKey;
        }

        this.takeoffContentService.prepareContentForTakeoff(itemId, itemProviderKey);
        this.showAddTakeoffPanel$.next(true);
        this.takeoffItemOpenChange.emit(true);
      });
  }

  private getContentProviderKey(addedItem: any, contentProviders: ContentProvider[]): string {
    switch (addedItem.data.source) {
      case Catalog.Assemblies:
        return contentProviders.find(
          (provider) => provider.providerKey === 'assemblies' || provider.providerKey === 'discovery-assemblies'
        ).providerKey;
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
            provider.providerKey === 'topaz-electrical-us' ||
            provider.providerKey === 'topaz-electrical-ca' ||
            provider.providerKey === 'discovery-na-electrical'
        ).providerKey;
    }
  }

  onTakeoffItemComponentReady(e: TakeoffAddItemComponentReadyEventArgs) {
    this.takeoffItemComponentReady.emit(e);
  }

  onTakeoffItemOpenChange(isOpen: boolean) {
    if (!isOpen) {
      this.contentSearchOptions.api?.clearSelectedResults();
    }
    this.showAddTakeoffPanel$.next(isOpen);
    this.takeoffItemOpenChange.emit(isOpen);
  }

  onTakeoffItemMeasureTypeChanged(e: TakeoffAddItemMeasureTypeEventArgs) {
    this.takeoffItemMeasureTypeChanged.emit(e);
  }

  onTakeoffItemQuantityCleared(e: TakeoffAddItemQuantityClearedEventArgs) {
    this.takeoffItemQuantityCleared.emit(e);
  }

  onTakeoffItemCommitted() {
    this.takeoffItemCommitted.emit();
  }

  onTakeoffItemCancelled() {
    this.takeoffItemCancelled.emit();
  }
}
