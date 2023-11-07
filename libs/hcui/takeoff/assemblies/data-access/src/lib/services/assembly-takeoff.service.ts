import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { AssemblyItem, AssemblyPriceLabor, CalculateAssemblyPriceLaborRequest } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { Observable, of } from 'rxjs';
import { AssemblyTakeoffConfig } from '../config/assembly-takeoff.config';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Injectable({
  providedIn: 'root',
})
export class AssemblyTakeoffService {

  constructor(
    @Inject(AssemblyTakeoffConfig) private assemblyTakeoffConfig: AssemblyTakeoffConfig,
    private httpClient: HttpClient,
  ) { }

  getAssemblyContents(estimateId: string, assemblyLineItemId: string) {
    return this.httpClient.get<EstimateLineItem[]>(
      `${this.assemblyTakeoffConfig.estimateLineItemURI}/assemblylineitem/records/get-assembly-contents` +
        `?estimateId=${estimateId}` +
        `&assemblyLineItemId=${assemblyLineItemId}`
    );
  }

  editAssembly(assembly: EstimateLineItem) {
    return this.httpClient.post<EstimateLineItem>(
      `${this.assemblyTakeoffConfig.estimateLineItemURI}/assemblylineitem/replace`,
      assembly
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

    const url = `${this.assemblyTakeoffConfig.estimateLineItemURIV2}/assemblylineitem/calculate-pricelabor`;
    return this.httpClient.post<AssemblyPriceLabor>(url, request);
  }

  assemblyItemExists(estimateId: string, itemDescription: string) {
    const encodedDescription = encodeURIComponent(itemDescription);
    return this.httpClient.get(
      `${this.assemblyTakeoffConfig.estimateLineItemURI}/assemblylineitem/records/exists` +
        `?estimateId=${estimateId}` +
        `&itemDescription=${encodedDescription}`
    );
  }
}
