import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { AssemblyItem, AssemblyPriceLabor, CalculateAssemblyPriceLaborRequest } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { Observable, of } from 'rxjs';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';

@Injectable({
  providedIn: 'root',
})
export class AssemblyTakeoffService {

  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private httpClient: HttpClient,
  ) { }

  getAssemblyContents(estimateId: string, assemblyLineItemId: string) {
    return this.httpClient.get<EstimateLineItem[]>(
      `${this.estimateLineItemBaseURI}/assemblylineitem/records/get-assembly-contents` +
        `?estimateId=${estimateId}` +
        `&assemblyLineItemId=${assemblyLineItemId}`
    );
  }

  calculateLengthCountAssemblyPriceLabor(
    assemblyLength: number,
    assemblyCount: number,
    assemblyItems: AssemblyItem[]
  ): Observable<AssemblyPriceLabor> {
    if (!assemblyLength && !assemblyCount) {
      // TODO: Can remove this when the service call below handles zeros
      return of(<AssemblyPriceLabor>{unitLabor: 0, unitPrice: 0, totalLabor: 0, totalPrice: 0});
    }

    const request = <CalculateAssemblyPriceLaborRequest> {
      assemblyCount: assemblyCount,
      assemblyLength: assemblyLength,
      assemblyContents: assemblyItems.map((child) => ({
        discountMultiplier: 1,
        quantity: child.totalQuantity ?? 0,
        unitPrice: child.unitPrice ?? 0,
        labor: child.laborHours ?? 0,
        measureType: child.measureType,
        priceQuantity: child.priceQuantity ?? 0,
        laborQuantity: child.laborQuantity ?? 0,
      })),
    };

    const url = `${this.estimateLineItemBaseURI}/v2/assemblylineitem/calculate-pricelabor`;
    return this.httpClient.post<AssemblyPriceLabor>(url, request);
  }

  assemblyItemExists(estimateId: string, itemDescription: string) {
    const encodedDescription = encodeURIComponent(itemDescription);
    return this.httpClient.get(
      `${this.estimateLineItemBaseURI}/assemblylineitem/records/exists` +
        `?estimateId=${estimateId}` +
        `&itemDescription=${encodedDescription}`
    );
  }
}
