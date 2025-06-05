import { Injectable } from '@angular/core';
import { AutomaticFittingsApi } from '@hcworkspace/takeoff/automatic-fittings/api';
import { AutomaticFittingsFacade } from '../+state/automatic-fittings.facade';
import { LengthTakeoffCircleAnnotation, LengthTakeoffLineAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AutomaticFittingsApiService implements AutomaticFittingsApi {
  readonly isFittingGenerationEnabled$: Observable<boolean>;
  readonly connectorToSolve$: Observable<any>;
  readonly lineSegments$: Observable<any>;
  readonly fittingsSolutions$: Observable<any>;

  constructor(private readonly facade: AutomaticFittingsFacade) {
    this.isFittingGenerationEnabled$ = this.facade.isFittingGenerationEnabled$;
    this.connectorToSolve$ = this.facade.connectorToSolve$;
    this.lineSegments$ = this.facade.lineSegments$;
    this.fittingsSolutions$ = this.facade.fittingsSolutions$;
  }

  addConnector(
    connector: LengthTakeoffCircleAnnotation,
    lineSegment: LengthTakeoffLineAnnotation,
    groupInformation: { id: string; description: string }
  ): void {
    this.facade.addConnector(connector, lineSegment, groupInformation);
  }

  removeLastConnector(): void {
    this.facade.removeLastConnector();
  }

  clearSolutionsFromState(): void {
    this.facade.clearSolutionsFromState();
  }
}