import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Observable } from 'rxjs';
import { filter, map, take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TakeoffContentService } from '../../services/takeoff-content.service';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
  TakeoffCommittedEventArgs,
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
  @Output() takeoffCommitted = new EventEmitter<TakeoffCommittedEventArgs>();
  @Output() takeoffCancelled = new EventEmitter();

  estimateLineItem: EstimateLineItem;
  contentSearchOptions = new ContentSearchOptions();
  showAddTakeoffPanel$ = new BehaviorSubject(false);
  selectedLineItem$: Observable<EstimateLineItem>;
  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private takeoffContentService: TakeoffContentService,
    private estimateTakeoffFacade: EstimateTakeoffFacade
  ) {}

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemAdded$.subscribe((item) => {
      this.takeoffContentService.prepareContentForTakeoff(item.data.id, item.providerKey);
      this.showAddTakeoffPanel$.next(true);
      this.takeoffPanelOpenChange.emit(true);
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
    this.stateService.featureDevBreadcrumbs$
      .pipe(
        take(1),
        filter((featureDevBreadcrumbs) => featureDevBreadcrumbs)
      )
      .subscribe(() => {
        this.panelHeight = 'calc(100vh - 119px)';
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
