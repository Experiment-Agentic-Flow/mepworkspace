import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Catalog, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TakeoffContentService } from '../../services/takeoff-content.service';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
} from '../takeoff-add-item/takeoff-add-item-event-args.model';

@Component({
  selector: 'mep-takeoff-search',
  templateUrl: './takeoff-search.component.html',
  styleUrls: ['./takeoff-search.component.scss'],
})
export class TakeoffSearchComponent implements OnInit {
  @Input() alwaysShowClearButtonOnQuantity = false;
  @Input() annotationGroupId: string;
  @Input() panelHeight = 'calc(100vh - 86px)';
  @Input() showAutomaticFittings = false;
  @Input() isQuantityReadOnly: boolean;

  @Output() takeoffPanelComponentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  @Output() takeoffPanelOpenChange = new EventEmitter<boolean>();
  @Output() takeoffMeasureTypeChanged = new EventEmitter<TakeoffAddItemMeasureTypeEventArgs>();
  @Output() takeoffQuantityCleared = new EventEmitter<TakeoffAddItemQuantityClearedEventArgs>();
  @Output() takeoffCommitted = new EventEmitter();
  @Output() takeoffCancelled = new EventEmitter();

  estimateLineItem: EstimateLineItem;
  contentSearchOptions = new ContentSearchOptions();
  showAddTakeoffPanel$ = new BehaviorSubject(false);
  selectedLineItem$: Observable<EstimateLineItem>;
  showBusy$ = new BehaviorSubject(false);
  FAVORITES_PROVIDER_KEY = 'favorites';

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private takeoffContentService: TakeoffContentService,
    private estimateTakeoffFacade: EstimateTakeoffFacade
  ) {}

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemAdded$.subscribe((item) => {
      this.showBusy$.next(true);
      this.takeoffContentService.prepareContentForTakeoff(item.data.id, item.providerKey);
      this.showAddTakeoffPanel$.next(true);
      this.takeoffPanelOpenChange.emit(true);
    });

    options.api.events.selectedItem$
      .pipe(withLatestFrom(this.stateService.contentProviders$))
      .subscribe(([selectedItemEvent, contentProviders]) => {
        debugger
        if (this.showAddTakeoffPanel$.value) {
          if (selectedItemEvent.data == null) {
            this.estimateTakeoffFacade.setSelectedLineItem(null);
            return;
          }

          let itemId: string;
          let itemProviderKey: string;
          if (selectedItemEvent.providerKey === this.FAVORITES_PROVIDER_KEY) {
            itemId = (selectedItemEvent.data as any).sourceId;
            itemProviderKey = this.getContentProviderKey(selectedItemEvent, contentProviders);
          } else {
            itemId = selectedItemEvent.data.id;
            itemProviderKey = selectedItemEvent.providerKey;
          }

          this.showBusy$.next(true);
          this.takeoffContentService.prepareContentForTakeoff(itemId, itemProviderKey);
        }
      });
  }

  ngOnInit() {
    this.contentSearchOptions.actions.addSearchItem.text =
      this.translocoService.translateObject('takeoff.addTakeoffButton');
    this.stateService.contentProviders$
      .pipe(
        take(1),
        //Change for the below line when assembly-library is complete so that assemblies does not appear at all in the library tab
        //map((providers: ContentProvider[]) => providers.filter((provider) => provider.providerKey !== "assemblies"  && provider.providerKey !== "assembly-library"))
        map((providers: ContentProvider[]) =>
          providers.filter((provider) => provider.providerKey !== 'assembly-library')
        )
      )
      .subscribe((providers) => {
        this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
      });

    this.selectedLineItem$ = this.estimateTakeoffFacade.selectedLineItem$;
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

  onTakeoffItemCommitted() {
    this.takeoffCommitted.emit();
  }

  onTakeoffItemCancelled() {
    this.takeoffCancelled.emit();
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
}
