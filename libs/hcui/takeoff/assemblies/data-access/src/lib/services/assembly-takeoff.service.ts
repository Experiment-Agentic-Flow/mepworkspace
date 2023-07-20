import { Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { AssemblyTakeoffConfig } from '../config/assembly-takeoff.config';
import { HttpClient } from '@angular/common/http';
import { AssemblyContentItem, AssemblyPriceLabor, CalculateAssemblyPriceLaborRequest } from '@hcworkspace/hcui/takeoff/assemblies/model';

@Injectable({
  providedIn: 'root',
})
export class AssemblyTakeoffService {

  constructor(
    @Inject(AssemblyTakeoffConfig) private assemblyTakeoffConfig: AssemblyTakeoffConfig,
    private httpClient: HttpClient,
  ) { }

  calculateLengthCountAssemblyPriceLabor(
    assemblyLength: number,
    assemblyCount: number,
    assemblyItems: AssemblyContentItem[]
  ): Observable<AssemblyPriceLabor> {
    const request = <CalculateAssemblyPriceLaborRequest> {
      assemblyCount: assemblyCount,
      assemblyLength: assemblyLength,
      assemblyContents: assemblyItems.map((child) => ({
        discountMultiplier: 1,
        quantity: child.totalQuantity,
        unitPrice: child.unitPrice,
        labor: child.laborHours,
        measureType: child.measureType,
        priceQuantity: child.priceQuantity,
        laborQuantity: child.laborQuantity,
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
