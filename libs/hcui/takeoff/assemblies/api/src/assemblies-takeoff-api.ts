import { AssemblyPriceLabor } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyView } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { Observable } from 'rxjs';

export abstract class AssembliesTakeoffApi {
  abstract getAssembly(estimateId: string, lineId: string): Observable<AssemblyView>;

  abstract calculateAssembly(
    estimateId: string,
    assemblyLength: number,
    assemblyCount: number,
    assemblyItems: any[]
  ): Observable<AssemblyPriceLabor>;
}
