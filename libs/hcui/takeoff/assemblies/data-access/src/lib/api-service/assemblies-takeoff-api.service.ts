import { Injectable } from '@angular/core';
import { AssembliesTakeoffApi } from '@hcworkspace/hcui/takeoff/assemblies/api';
import { AssemblyPriceLabor } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Observable } from 'rxjs';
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
  constructor(private assemblyTakeoffService: AssemblyTakeoffService) {}

  getAssemblyContents(estimateId: string, assemblyLineItemId: string): Observable<EstimateLineItem[]> {
    return this.assemblyTakeoffService.getAssemblyContents(estimateId, assemblyLineItemId);
  }

  calculateLengthCountAssemblyPriceLabor(
    assemblyLength: number,
    assemblyCount: number,
    assemblyItems: any[]
  ): Observable<AssemblyPriceLabor> {
    return this.assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor(
      assemblyLength,
      assemblyCount,
      assemblyItems
    );
  }
}
