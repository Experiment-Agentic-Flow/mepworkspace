import { Injectable, inject } from '@angular/core';
import { CustomItemsTakeoffApi } from '@hcworkspace/takeoff/custom-items/api'; 
import { CustomItemsTakeoffFacade } from '../+state/custom-items-takeoff.facade';

/**
 * `CustomItemsTakeoffApiService`
 * Implements the CustomItemsTakeoffApi interface that provides access to custom items takeoff related operations
 */
@Injectable({
  providedIn: 'root',
})
export class CustomItemsTakeoffApiService implements CustomItemsTakeoffApi {
  private customItemsTakeoffFacade = inject(CustomItemsTakeoffFacade);

  loadCustomItems(): void {
    this.customItemsTakeoffFacade.loadCustomItems();
  }
}
