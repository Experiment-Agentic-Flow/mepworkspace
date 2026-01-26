import { inject, Injectable } from '@angular/core';
import { SplitWindowTakeoffApi } from '@hcworkspace/hcui/takeoff/split-window/api';
import { SplitWindowTakeoffFacade } from '../+state/split-window-orchestration/split-window-takeoff-spike/split-window-takeoff.facade';

/**
 * `SplitWindowTakeoffApiService`
 * Implements the SplitWindowTakeoffApi interface that provides access to takeoff related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the SplitWindowTakeoffApi. It is not intended to be used directly.
 * Consumers should instead inject the SplitWindowTakeoffApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class SplitWindowTakeoffApiService implements SplitWindowTakeoffApi {
  private readonly splitWindowTakeoffFacade = inject(SplitWindowTakeoffFacade);
  
  scaleChangeSuccess$ = this.splitWindowTakeoffFacade.scaleChangeSuccess$;
}
