import { computed, effect, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { Store } from '@ngrx/store';
import * as ToggleQuery from './automatic-fittings-toggle/automatic-fittings-toggle.selectors';
import * as AutomaticFittingsActions from './automatic-fittings.actions';
import { automaticFittingsQuery } from './automatic-fittings.selectors';

@Injectable()
export class AutomaticFittingsFacade {
  isFittingGenerationEnabled$ = this.store.select(ToggleQuery.getIsFittingGenerationEnabled);
  isFittingGenerationEnabled = toSignal(this.isFittingGenerationEnabled$);
  connectorToSolve$ = this.store.select(automaticFittingsQuery.getConnectorToSolve);
  lineSegments$ = this.store.select(automaticFittingsQuery.getLineSegments);
  fittingsSolutions$ = this.store.select(automaticFittingsQuery.getFittingsSolutions);

  private readonly isAutoFittingsSupported = computed(() => {
    return this.sharedGraphicalTakeoffApi.takeoffInProgress()?.isLinkToEstimatingStep === false;
  });

  constructor(
    private readonly store: Store,
    private readonly sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi
  ) {
    effect(() => {
      const isSupported = this.isAutoFittingsSupported();
      this.store.dispatch(AutomaticFittingsActions.setAutoFittingsSupported({ isSupported }));
    });
  }

  //add connector with associated line segment and group information
  //both connector and line segment are drawn together and processed in the same action  
  addConnector(
    connector: LengthTakeoffCircleAnnotation,
    lineSegment: LengthTakeoffLineAnnotation,
    groupInformation: { id: string; description: string }
  ) {
    this.store.dispatch(
      AutomaticFittingsActions.addConnector({
        connector: connector,
        lineSegment: lineSegment,
        groupInformation: groupInformation,
      })
    );
  }

  removeLastConnector(hasBend: boolean, connectorId?: string, lineId?: string) {
    this.store.dispatch(AutomaticFittingsActions.removeLastConnector({ hasBend, connectorId, lineId }));
  }

  setNextConnector(nextConnector: LengthTakeoffCircleAnnotation) {
    this.store.dispatch(AutomaticFittingsActions.setNextConnector({ nextConnector }));
  }
  
  clearSolutionsFromState() {
    this.store.dispatch(AutomaticFittingsActions.clearSolutions());
  }
}
