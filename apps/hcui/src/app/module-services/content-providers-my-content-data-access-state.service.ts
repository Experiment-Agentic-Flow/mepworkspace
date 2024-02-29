import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

@Injectable({ providedIn: 'root' })
export class ContentProvidersMyContentDataAccessStateService extends StateService {
  selectedEstimate$: Observable<Estimate>;
  annotationGroups$: Observable<AnnotationGroup[]>;

  constructor(
    estimateFacade: EstimatesFacade,
    private annotationsFacade: AnnotationsFacade,
    ) {
    super();
    this.selectedEstimate$ = estimateFacade.selectedEstimate$;
    this.annotationGroups$ = this.annotationsFacade.annotationGroups$;
  }
}
