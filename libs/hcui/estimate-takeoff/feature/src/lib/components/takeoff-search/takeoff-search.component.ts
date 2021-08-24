import { Component, OnInit, OnDestroy } from '@angular/core';
import { EstimateLineItem, EstimateLineItemCreationConfig, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, EMPTY, Observable } from 'rxjs';
import { filter, pairwise, take, takeWhile, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TakeoffContentService } from '../../services/takeoff-content.service';

@Component({
  selector: 'hcworkspace-takeoff-search',
  templateUrl: './takeoff-search.component.html',
  styleUrls: ['./takeoff-search.component.scss'],
})
export class TakeoffSearchComponent implements OnInit, OnDestroy {
  alive = true;
  isAddTakeoffBusy = false;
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

  onTakeoffAddItemOpenChange(isOpen) {
    if (!isOpen) {
      this.contentSearchOptions.api?.clearSelectedResults();
    }
    this.showAddTakeoffPanel$.next(isOpen);

    console.log("slider opened/closed");
  }

  ngOnDestroy(): void {
    this.alive = false;
  }
}
