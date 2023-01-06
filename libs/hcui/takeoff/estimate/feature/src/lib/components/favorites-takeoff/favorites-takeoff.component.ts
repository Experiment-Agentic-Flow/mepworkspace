import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Catalog, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Observable } from 'rxjs';
import { filter, take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TakeoffContentService } from '../../services/takeoff-content.service';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
  TakeoffCommittedEventArgs,
} from '../takeoff-add-item/takeoff-add-item-event-args.model';

@Component({
  selector: 'mep-favorites-takeoff',
  templateUrl: './favorites-takeoff.component.html',
  styleUrls: ['./favorites-takeoff.component.scss'],
})
export class FavoritesTakeoffComponent implements OnInit {
  @Input() alwaysShowClearButtonOnQuantity = false;
  @Input() annotationGroupId: string;
  @Input() panelHeight = 'calc(100vh - 86px)';
  @Input() showAutomaticFittings = false;

  @Output() takeoffPanelComponentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  @Output() takeoffPanelOpenChange = new EventEmitter<boolean>();
  @Output() takeoffMeasureTypeChanged = new EventEmitter<TakeoffAddItemMeasureTypeEventArgs>();
  @Output() takeoffQuantityCleared = new EventEmitter<TakeoffAddItemQuantityClearedEventArgs>();
  @Output() takeoffCommitted = new EventEmitter();
  @Output() takeoffCancelled = new EventEmitter();

  FAVORITES_PROVIDER_KEY = 'favorites';
  contentSearchOptions = new ContentSearchOptions();
  showAddTakeoffPanel$ = new BehaviorSubject(false);
  selectedLineItem$: Observable<EstimateLineItem>;

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private takeoffContentService: TakeoffContentService,
    private estimateTakeoffFacade: EstimateTakeoffFacade
  ) {}

  ngOnInit() {
    this.contentSearchOptions.breadcrumbsEnabled = false;
    this.contentSearchOptions.actions.addSearchItem.text =
      this.translocoService.translateObject('takeoff.addTakeoffButton');
    this.selectedLineItem$ = this.estimateTakeoffFacade.selectedLineItem$;

    this.stateService.favoritesContentProviders$.pipe(take(1)).subscribe((providers) => {
      this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
    });
    this.stateService.featureDevBreadcrumbs$
      .pipe(
        take(1),
        filter((featureDevBreadcrumbs) => featureDevBreadcrumbs)
      )
      .subscribe(() => {
        this.panelHeight = 'calc(100vh - 119px)';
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
        this.takeoffPanelOpenChange.emit(true);
      });
  }

  private getContentProviderKey(addedItem: any, contentProviders: ContentProvider[]): string {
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
            provider.providerKey === 'topaz-electrical-us' ||
            provider.providerKey === 'topaz-electrical-ca' ||
            provider.providerKey === 'discovery-na-electrical'
        ).providerKey;
    }
  }

  onTakeoffItemComponentReady(e: TakeoffAddItemComponentReadyEventArgs) {
    this.takeoffPanelComponentReady.emit(e);
  }

  onTakeoffItemOpenChange(isOpen: boolean) {
    if (!isOpen) {
      this.contentSearchOptions.api?.clearSelectedResults();
    }
    this.showAddTakeoffPanel$.next(isOpen);
    this.takeoffPanelOpenChange.emit(isOpen);
  }

  onTakeoffItemMeasureTypeChanged(e: TakeoffAddItemMeasureTypeEventArgs) {
    this.takeoffMeasureTypeChanged.emit(e);
  }

  onTakeoffItemQuantityCleared(e: TakeoffAddItemQuantityClearedEventArgs) {
    this.takeoffQuantityCleared.emit(e);
  }

  onTakeoffItemCommitted(eventArgs: TakeoffCommittedEventArgs) {
    this.takeoffCommitted.emit(eventArgs);
  }

  onTakeoffItemCancelled() {
    this.takeoffCancelled.emit();
  }
}
