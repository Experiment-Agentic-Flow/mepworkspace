
import { Observable } from 'rxjs';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

export abstract class AssembliesTakeoffApi {
  abstract getAssemblyContents(estimateId: string, assemblyLineItemId: string): Observable<EstimateLineItem[]>;
  abstract designationSelectedForTakeoff(catalog: string, itemId: string, designationName: string): void;
}
