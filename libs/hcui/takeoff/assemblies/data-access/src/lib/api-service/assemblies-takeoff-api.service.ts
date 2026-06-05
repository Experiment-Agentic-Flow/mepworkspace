import { Injectable } from '@angular/core';
import { AssembliesTakeoffApi } from '@hcworkspace/hcui/takeoff/assemblies/api';
import { AssemblyPriceLabor, AssemblyView } from '@hcworkspace/hcui/takeoff/assemblies/model';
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

  getAssembly(estimateId: string, lineId: string): Observable<AssemblyView> {
    return this.assemblyTakeoffService.getAssembly(estimateId, lineId);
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
