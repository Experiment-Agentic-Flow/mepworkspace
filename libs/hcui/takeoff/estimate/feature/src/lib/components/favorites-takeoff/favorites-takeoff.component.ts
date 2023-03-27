import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Observable } from 'rxjs';
import { filter, take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TakeoffContentService } from '../../services/takeoff-content.service';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
  TakeoffCommittedEventArgs,
} from '../takeoff-add-item/takeoff-add-item-event-args.model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';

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

  private featureTopazDiscoveryUK: boolean;

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private takeoffContentService: TakeoffContentService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private toastService: MepToastService
  ) {}

  ngOnInit() {
    this.contentSearchOptions.breadcrumbsEnabled = false;
    this.contentSearchOptions.actions.addSearchItem.text = this.translocoService.translateObject(
      'estimateTakeoffFeature.addTakeoffButton'
    );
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
    this.stateService.featureTopazDiscoveryUK$
      .pipe(take(1))
      .subscribe((featureTopazDiscoveryUK) => (this.featureTopazDiscoveryUK = featureTopazDiscoveryUK));
  }

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemAdded$.subscribe((addedItem) => {
      let itemId: string;
      let catalog: Catalog;
      if (addedItem.providerKey === this.FAVORITES_PROVIDER_KEY) {
        const { source, sourceId } = addedItem.data as any;
        itemId = sourceId;
        catalog = source as Catalog;
      } else {
        itemId = addedItem.data.id;
        catalog = addedItem.providerKey as Catalog;
      }

      if (this.featureTopazDiscoveryUK && catalog == Catalog.Luckins) {
        this.toastService.error(
          this.translocoService.translate('estimateTakeoffFeature.addItem.takeoffFavoritesLuckinsError')
        );
        return;
      }
      this.takeoffContentService.prepareContentForTakeoff(itemId, catalog);
      this.showAddTakeoffPanel$.next(true);
      this.takeoffPanelOpenChange.emit(true);
    });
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
