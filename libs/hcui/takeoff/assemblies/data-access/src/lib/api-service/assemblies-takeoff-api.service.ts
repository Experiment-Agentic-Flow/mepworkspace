import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AssembliesTakeoffApi } from '@hcworkspace/hcui/takeoff/assemblies/api';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AssemblyTakeoffService } from '../services/assembly-takeoff.service';
import { AssemblyFacade } from '../+state/assembly/assembly.facade';

/**
 * `AssembliesTakeoffApiService`
 * Implements the AssembliesTakeoffApi interface that provides access to estimate takeoff related state and operations
 *
 */
@Injectable({
  providedIn: 'root',
})
export class AssembliesTakeoffApiService implements AssembliesTakeoffApi {
  constructor(
    private assemblyTakeoffService: AssemblyTakeoffService,
    private assemblyFacade: AssemblyFacade
  ) { }

  getAssemblyContents(estimateId: string, assemblyLineItemId: string): Observable<EstimateLineItem[]> {
    return this.assemblyTakeoffService.getAssemblyContents(estimateId, assemblyLineItemId);
  }

  designationSelectedForTakeoff(catalog: string, itemId: string, designationName: string): void {
    this.assemblyFacade.designationSelectedForTakeoff(catalog, itemId, designationName);
  }
}
