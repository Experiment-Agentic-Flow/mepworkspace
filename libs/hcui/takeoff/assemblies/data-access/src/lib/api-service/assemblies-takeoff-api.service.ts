import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AssembliesTakeoffApi } from '@hcworkspace/hcui/takeoff/assemblies/api';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AssemblyTakeoffService } from '../services/assembly-takeoff.service';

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
  ) { }

  getAssemblyContents(estimateId: string, assemblyLineItemId: string): Observable<EstimateLineItem[]> {
    return this.assemblyTakeoffService.getAssemblyContents(estimateId, assemblyLineItemId);
  }
}
