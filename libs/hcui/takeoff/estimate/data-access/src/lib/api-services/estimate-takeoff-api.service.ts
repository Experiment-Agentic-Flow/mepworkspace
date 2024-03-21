import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';
import { Actions, ofType } from '@ngrx/effects';
import * as EstimateTakeoffActions from '../+state/estimate-takeoff.actions';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';

/**
 * `EstimateTakeoffApiService`
 * Implements the EstimateTakeoffApi interface that provides access to data related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the EstimateTakeoffApiService. It is not intended to be used directly.
 * Consumers should instead inject the EstimateTakeoffApiService abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class EstimateTakeoffApiService implements EstimateTakeoffApi {

  linkAnnotation$: Observable<{
    selectedLineItemId: string,
    itemDescription: string,
    lineItemType: AnnotationGroupType,
  }>;
  cancelLinkAnnotation$: Observable<void>;

  constructor( private actions$: Actions) {
    this.linkAnnotation$ = this.actions$.pipe(ofType(EstimateTakeoffActions.linkAnnotation))
    this.cancelLinkAnnotation$ = this.actions$.pipe(ofType(EstimateTakeoffActions.cancelLinkAnnotation));
  }

}
