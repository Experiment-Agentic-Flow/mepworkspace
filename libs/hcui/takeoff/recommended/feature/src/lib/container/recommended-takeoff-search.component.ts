import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { TakeoffRecommendedFeatureStateServiceInterface } from '../application-services/state.service';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, Subject, takeUntil } from 'rxjs';


@Component({
  selector: 'mep-recommended-takeoff',
  templateUrl: './recommended-takeoff-search.component.html',
  styleUrls: ['./recommended-takeoff-search.component.scss'],
})
export class RecommendedTakeoffSearchComponent implements OnInit, OnDestroy  {
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;
  destroyed$ = new Subject<void>();
  
  constructor(
    private stateService: TakeoffRecommendedFeatureStateServiceInterface,
  ) {}

  ngOnInit() {
    this.providerConfigs$ = this.stateService.searchProviderConfigs$.pipe(takeUntil(this.destroyed$));
  }

  ngOnDestroy() {
    this.destroyed$.next();
  }
}