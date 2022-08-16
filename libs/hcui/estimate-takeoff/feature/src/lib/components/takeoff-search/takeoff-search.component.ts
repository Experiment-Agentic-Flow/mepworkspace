import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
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
  showBusy$ = new BehaviorSubject(false);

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

    combineLatest([options.api.events.selectedItem$, this.showAddTakeoffPanel$.asObservable()])
      .pipe(filter(([, showAddTakeoffPanel]) => showAddTakeoffPanel))
      .subscribe(([selectedItemEvent]) => {
        if (selectedItemEvent.data == null) {
          this.estimateTakeoffFacade.setSelectedLineItem(null);
          return;
        }

        this.showBusy$.next(true);
        this.takeoffContentService.prepareContentForTakeoff(selectedItemEvent.data.id, selectedItemEvent.providerKey);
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

  onTakeoffItemCommitted(eventArgs: TakeoffCommittedEventArgs) {
    this.takeoffCommitted.emit(eventArgs);
  }

  onTakeoffItemCancelled() {
    this.takeoffCancelled.emit();
  }
}
