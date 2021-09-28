import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Observable } from 'rxjs';
import { take } from 'rxjs/operators';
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
  @Input() panelHeight = 'calc(100vh - 96px)';

  @Output() takeoffItemComponentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  @Output() takeoffItemOpenChange = new EventEmitter<boolean>();
  @Output() takeoffItemMeasureTypeChanged = new EventEmitter<TakeoffAddItemMeasureTypeEventArgs>();
  @Output() takeoffItemQuantityCleared = new EventEmitter<TakeoffAddItemQuantityClearedEventArgs>();
  @Output() takeoffItemCommitted = new EventEmitter();
  @Output() takeoffItemCancelled = new EventEmitter();

  estimateLineItem: EstimateLineItem;
  isNewApplicationNavigationEnabled$: Observable<boolean>;
  contentSearchOptions = new ContentSearchOptions();
  showAddTakeoffPanel$ = new BehaviorSubject(false);

  constructor(
    private stateService: StateService,
    private translocoService: TranslocoService,
    private takeoffContentService: TakeoffContentService
  ) {}

  onContentSearchReady(options: ContentSearchOptions) {
    options.api.events.searchItemAdded$.subscribe((item) => {
      this.takeoffContentService.prepareContentForTakeoff(item.data.id, item.providerKey);
      this.showAddTakeoffPanel$.next(true);
      this.takeoffItemOpenChange.emit(true);
    });
  }

  ngOnInit() {
    this.contentSearchOptions.actions.addSearchItem.text = this.translocoService.translateObject(
      'takeoff.addTakeoffButton'
    );
    this.stateService.contentProviders$.pipe(take(1)).subscribe((providers) => {
      this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
    });
    this.isNewApplicationNavigationEnabled$ = this.stateService.featureNewApplicationNavigation$;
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
