import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  AssemblyItem,
  AssemblyPriceLabor,
  CalculateAssemblyPriceLaborRequest,
  UpdateAssemblyLineItemRequest,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import { Observable, of } from 'rxjs';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AssemblyDefinition } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
@Injectable({
  providedIn: 'root',
})
export class AssemblyTakeoffService {
  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private httpClient: HttpClient
  ) {}

  updateAssemblyTakeoff(updateRequest: UpdateAssemblyLineItemRequest) {
    const url = `${this.estimateLineItemBaseURI}/v2/assemblylineitem/update`;
    return this.httpClient.post(url, updateRequest);
  }

  getAssemblyContents(estimateId: string, assemblyLineItemId: string) {
    return this.httpClient.get<EstimateLineItem[]>(
      `${this.estimateLineItemBaseURI}/v2/assemblylineitem/records/get-assembly-contents` +
        `?estimateId=${estimateId}` +
        `&assemblyLineItemId=${assemblyLineItemId}`
    );
  }

  getAssemblyDefinition(estimateId: string, itemId: string) {
    return this.httpClient.get<AssemblyDefinition>(
      `${this.estimateLineItemBaseURI}/v1/${estimateId}/assemblies/definitions/${itemId}`
    );
  }

  calculateLengthCountAssemblyPriceLabor(
    assemblyLength: number,
    assemblyCount: number,
    assemblyItems: AssemblyItem[]
  ): Observable<AssemblyPriceLabor> {
    const request = <CalculateAssemblyPriceLaborRequest>{
      assemblyCount: assemblyCount,
      assemblyLength: assemblyLength,
      assemblyContents: assemblyItems.map((child) => ({
        discountMultiplier: child.discountMultiplier == null ? 1 : child.discountMultiplier,
        quantity: child.totalQuantity ?? 0,
        unitPrice: child.unitPrice ?? 0,
        netPrice: child.netPrice ?? 0,
        labor: child.laborHours ?? 0,
        measureType: child.measureType,
        priceQuantity: child.priceQuantity ?? 0,
        laborQuantity: child.laborQuantity ?? 0,
        assemblyProperties: {
          itemFrequency: child.frequency,
          itemQuantity: child.quantity,
          calculationBase: child.calculationBase,
        },
      })),
    };

    const url = `${this.estimateLineItemBaseURI}/v2/assemblylineitem/calculate-pricelabor`;
    return this.httpClient.post<AssemblyPriceLabor>(url, request);
  }

  assemblyItemExists(estimateId: string, itemDescription: string, originalItemId?: string) {
    const encodedDescription = encodeURIComponent(itemDescription);
    return this.httpClient.get(
      `${this.estimateLineItemBaseURI}/v2/assemblylineitem/records/exists` +
        `?estimateId=${estimateId}` +
        `&itemDescription=${encodedDescription}` +
        (originalItemId != null ? `&originalItemId=${originalItemId}` : '')
    );
  }
}
