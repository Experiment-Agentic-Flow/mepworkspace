import { Injectable } from '@angular/core';
import {
  EstimateLineItemPriceUpdate,
  EstimateLineItemSummaryService,
  SummaryFacade,
} from '@hcworkspace/hcui/summary/data-access';
import { catchError, map, switchMap } from 'rxjs/operators';
import { LuckinsItemPriceUpdate, LuckinsPriceUpdateService } from '@hcworkspace/hcui/legacy/luckinsmodule';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PriceUpdateService {
  constructor(
    private summaryFacade: SummaryFacade,
    private luckinsPriceUpdateService: LuckinsPriceUpdateService,
    private estimateLineItemSummaryService: EstimateLineItemSummaryService
  ) {}

  checkForPriceUpdate(estimateId: string, catalogs: string[]) {
    this.summaryFacade.checkingPriceUpdateForEstimateLineItems();
    if (!!estimateId && catalogs.length > 0) {
      this.estimateLineItemSummaryService
        .getEstimateLineItemsForPriceUpdate(estimateId, catalogs)
        .pipe(
          switchMap((lineItems) => {
            if (lineItems?.length > 0) {
              const luckinsItems = lineItems.map(
                (lineItem) =>
                  <LuckinsItemPriceUpdate>{
                    tsiItemCode: lineItem.itemId,
                    price: lineItem.unitPrice,
                  }
              );

              return this.luckinsPriceUpdateService.checkForPriceUpdate(luckinsItems).pipe(
                map((luckinsUpdatedPriceItems) =>
                  luckinsUpdatedPriceItems.map((priceUpdatedItem) => {
                    const lineItem = lineItems.find((item) => item.itemId === priceUpdatedItem.tsiItemCode);
                    return <EstimateLineItemPriceUpdate>{
                      ...lineItem,
                      unitPrice: priceUpdatedItem.price,
                      labor: priceUpdatedItem.labor,
                      priceLaborUnit: priceUpdatedItem.priceQuantity,
                      priceLaborUnitDisplayValue: priceUpdatedItem.priceQuantity.toString(),
                    };
                  })
                ),
                catchError(() => of([]))
              );
            } else {
              return of([]);
            }
          })
        )
        .subscribe(
          (updatedPriceEstimateLineItems) => {
            this.summaryFacade.priceUpdateEstimateLineItemsLoaded(updatedPriceEstimateLineItems);
          },
          (_) => {
            this.summaryFacade.priceUpdateEstimateLineItemsLoaded([]);
          }
        );
    } else {
      this.summaryFacade.priceUpdateEstimateLineItemsLoaded([]);
    }
  }
}
