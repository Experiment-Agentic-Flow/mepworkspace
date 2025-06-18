import { inject, Injectable } from '@angular/core';
import { SplitWindowDrawingFacade } from '../+state/split-window-drawing.facade';
import { SplitWindowDrawingApi } from '@hcworkspace/hcui/takeoff/split-window/api';

/**
 * `SplitWindowDrawingApiService`
 * Implements the SplitWindowDrawingApi interface that provides access to drawings related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the SplitWindowDrawingApi. It is not intended to be used directly.
 * Consumers should instead inject the SplitWindowDrawingApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class SplitWindowDrawingApiService implements SplitWindowDrawingApi {
  private readonly splitWindowDrawingFacade = inject(SplitWindowDrawingFacade);
  isPrimaryDrawingDetached$ = this.splitWindowDrawingFacade.isWindowDrawingDetached$;
}
