import { AssemblyPriceLabor } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Observable } from 'rxjs';

export abstract class AssembliesTakeoffApi {
  abstract getAssemblyContents(estimateId: string, assemblyLineItemId: string): Observable<EstimateLineItem[]>;

  abstract calculateLengthCountAssemblyPriceLabor(
    assemblyLength: number,
    assemblyCount: number,
    assemblyItems: any[]
  ): Observable<AssemblyPriceLabor>;
}
