import { Injectable, inject } from '@angular/core';
import { AutomaticFittingsApi } from '@hcworkspace/takeoff/automatic-fittings/api';
import { AutomaticFittingsFacade } from '../+state/automatic-fittings.facade';
import { AutomaticFittingsSolverService } from '../services/automatic-fittings-solver.service';
import {
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AutomaticFittingsApiService implements AutomaticFittingsApi {
  readonly isFittingGenerationEnabled$: Observable<boolean>;
  readonly connectorToSolve$: Observable<any>;
  readonly lineSegments$: Observable<any>;
  readonly fittingsSolutions$: Observable<any>;

  private facade = inject(AutomaticFittingsFacade);
  private automaticFittingsSolverService = inject(AutomaticFittingsSolverService);

  constructor() {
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

  removeLastConnector(hasBend: boolean, connectorId?: string, lineId?: string): void {
    this.facade.removeLastConnector(hasBend, connectorId, lineId);
  }

  setNextConnector(nextConnector: LengthTakeoffCircleAnnotation): void {
    this.facade.setNextConnector(nextConnector);
  }
  
  clearSolutionsFromState(): void {
    this.facade.clearSolutionsFromState();
  }

  getBendAngle(line1: LengthTakeoffLineAnnotation, line2: LengthTakeoffLineAnnotation): number {
    return this.automaticFittingsSolverService.getBendAngle(line1, line2);
  }
}
