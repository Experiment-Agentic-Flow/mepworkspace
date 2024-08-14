import { Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { OrderDirection } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsFacade } from '../+state/annotations.facade';

/**
 * `AnnotationsApiService`
 * Implements the AnnotationsApi interface that provides access to annotations related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the AnnotationsApi. It is not intended to be used directly.
 * Consumers should instead inject the AnnotationsApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class AnnotationsApiService implements AnnotationsApi {
  readonly annotationQtyOrLinkChanged$ = this.annotationsFacade.annotationQtyOrLinkChanged$;
  readonly annotationGroups$ = this.annotationsFacade.annotationGroups$;
  readonly filteredAnnotationGroups$ = this.annotationsFacade.filteredAnnotationGroups$;
  readonly currentAdderOrElevationValue$ = this.annotationsFacade.currentAdderOrElevationValue$;

  constructor(private annotationsFacade: AnnotationsFacade) {}

  updateCurrentAdderOrElevationValue(currentAdderOrElevationValue?: number) {
    this.annotationsFacade.updateCurrentAdderOrElevationValue(currentAdderOrElevationValue);
  }

  updateFilterTakeoffIds(takeoffIds: string[]) {
    this.annotationsFacade.updateFilterTakeoffIds(takeoffIds);
  }

  setOrderAndSaveAnnotationGroups(groupIds: string[], orderDirection: OrderDirection): void {
    this.annotationsFacade.setOrderAndSaveAnnotationGroups(groupIds, orderDirection);
  }
}
