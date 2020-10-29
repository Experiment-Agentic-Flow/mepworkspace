import { StateService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { Currency } from '@hcworkspace/utils-common';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { AuthFacade } from '@hcworkspace/persist';

@Injectable({ providedIn: 'root' })
export class EstimateTakeoffStateService extends StateService {
  accessToken$: Observable<string>;
  contentProvider$: Observable<ContentProviderConfig>;
  currency$: Observable<Currency>;
  selectedEstimateId$: Observable<string>;
  selectedPhysicalDrawingId$: Observable<string>;
  selectedDrawingId$: Observable<string>;

  constructor(
    private contentProviderFactory: ContentProviderFactory,
    private estimatesFacade: EstimatesFacade,
    private drawingsFacade: DrawingsFacade,
    private authFacade: AuthFacade,
  ) {
    super();
    this.contentProvider$ = this.contentProviderFactory.contentProvider$;
    this.currency$ = this.estimatesFacade.currency$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.selectedPhysicalDrawingId$ = this.estimatesFacade.selectedPhysicalDrawingId$;
    this.selectedDrawingId$ = this.drawingsFacade.selectedId$;
    this.accessToken$ = authFacade.token$;
  }
}
