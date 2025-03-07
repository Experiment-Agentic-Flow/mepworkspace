import { DesignationsApi } from '@hcworkspace/hcui/takeoff/designations/api';
import { DesignationsFacade } from '../+state/designations.facade';
import { Injectable, Signal } from '@angular/core';


/**
 * `DesignationsApiService`
 * Implements the DesignationsApi interface that provides access to designations related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the DesignationsApi. It is not intended to be used directly.
 * Consumers should instead inject the DesignationsApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class DesignationsApiService implements DesignationsApi {
  categoryId: Signal<string>;

  constructor(private designationsFacade: DesignationsFacade) {
    this.categoryId = this.designationsFacade.categoryId;
  }
  
}
