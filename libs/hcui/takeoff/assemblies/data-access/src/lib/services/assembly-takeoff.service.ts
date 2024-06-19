import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { AssemblyItem, AssemblyPriceLabor, CalculateAssemblyPriceLaborRequest } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { Observable, of, take } from 'rxjs';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { StateService } from '@hcworkspace/takeoff/estimate/data-access';

@Injectable({
  providedIn: 'root',
})
export class AssemblyTakeoffService {
  private isAssemblyItemsEnhancementsEnabled: boolean;

  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemBaseURI,
    private httpClient: HttpClient,
    private stateService: StateService
  ) {
    this.stateService.featureAssemblyItemsEnhancements$.pipe(take(1)).subscribe((isAssemblyItemsEnhancementsEnabled) => {
      this.isAssemblyItemsEnhancementsEnabled = isAssemblyItemsEnhancementsEnabled;
    });
  }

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
      return of(<AssemblyPriceLabor>{ unitLabor: 0, unitPrice: 0, totalLabor: 0, totalPrice: 0 });
    }

    // This is the calculation that happens in the service call... or pretty close :)
    // We could avoid the service call and do the calculation here.
    // 
    // let unitPrice = 0;
    // let unitLabor = 0;
    // let totalPrice = 0;
    // let totalLabor = 0;
    //
    // assemblyItems.forEach((child) => {
    //
    //   const calculationBase = GetCalculationBase(child); // This is a helper function that gets the calculation base or converts the measureType to calculation base 
    //   const price = (child.unitPrice ?? 0) / (child.priceQuantity ?? 1);
    //   const labor = (child.laborHours ?? 0) / (child.laborQuantity ?? 1);
    //
    //   // Absolute items are not multiplied by the assembly count or length, they are not part of the unit price
    //   if(!calculationBase === CalculationBaseType.Absolute){
    //    unitPrice += price * ((child.quantity ?? 1) / (child.frequency ?? 1));
    //    unitLabor += labor * ((child.quantity ?? 1) / (child.frequency ?? 1));
    //   }
    //
    //   totalPrice += price * child.totalQuantity;
    //   totalLabor += labor * child.totalQuantity;
    // });

    // return of(<AssemblyPriceLabor>{unitLabor: unitLabor, unitPrice: unitPrice, totalLabor: totalLabor, totalPrice: totalPrice});
    const request = <CalculateAssemblyPriceLaborRequest>{
      assemblyCount: assemblyCount,
      assemblyLength: assemblyLength,
      assemblyContents: assemblyItems
        .map((child) => ({
          discountMultiplier: 1,
          quantity: child.totalQuantity ?? 0,
          unitPrice: child.unitPrice ?? 0,
          labor: child.laborHours ?? 0,
          measureType: child.measureType,
          priceQuantity: child.priceQuantity ?? 0,
          laborQuantity: child.laborQuantity ?? 0,
          //Set assembly properties only when CT_AssemblyItemsEnhancements is enabled
          assemblyProperties: this.isAssemblyItemsEnhancementsEnabled ? {
            itemFrequency: child.frequency,
            itemQuantity: child.quantity,
            calculationBase: child.calculationBase
          } : undefined
        })),
    };

    const url = `${this.estimateLineItemBaseURI}/v2/assemblylineitem/calculate-pricelabor`;
    return this.httpClient.post<AssemblyPriceLabor>(url, request);
  }

  assemblyItemExists(estimateId: string, itemDescription: string, originalItemId?: string) {
    const encodedDescription = encodeURIComponent(itemDescription);
    return this.httpClient.get(
      `${this.estimateLineItemBaseURI}/assemblylineitem/records/exists` +
      `?estimateId=${estimateId}` +
      `&itemDescription=${encodedDescription}` +
      (originalItemId != null ? `&originalItemId=${originalItemId}` : '')
    );
  }
}
