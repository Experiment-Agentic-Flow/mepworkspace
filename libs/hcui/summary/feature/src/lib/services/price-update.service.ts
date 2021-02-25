import { Injectable } from '@angular/core';
import { Catalog, EstimationSettings } from '@hcworkspace/data-models/estimate-models';
import {
  EstimateLineItemPriceUpdate,
  EstimateLineItemSummaryService,
  SummaryFacade,
} from '@hcworkspace/hcui/summary/data-access';
import { catchError, filter, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { LuckinsItemPriceUpdate, LuckinsPriceUpdateService } from '@hcworkspace/luckinsmodule';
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
            const luckinsItems = lineItems.map(
              (lineItem) =>
                <LuckinsItemPriceUpdate>{
                  tsiItemCode: lineItem.itemId,
                  price: lineItem.unitPrice,
                }
            );

            return this.luckinsPriceUpdateService
              .checkForPriceUpdate(luckinsItems)
              .pipe(catchError(() => of(<LuckinsItemPriceUpdate[]>[])));
          })
        )
        .subscribe(
          (luckinsUpdatedPriceItems) => {
            const updatedPriceEstimateLineItems = luckinsUpdatedPriceItems.map(
              (priceUpdatedItem) =>
                <EstimateLineItemPriceUpdate>{
                  itemId: priceUpdatedItem.tsiItemCode,
                  unitPrice: priceUpdatedItem.price,
                  labor: priceUpdatedItem.labor,
                  priceLaborUnit: priceUpdatedItem.priceQuantity,
                  priceLaborUnitDisplayValue: priceUpdatedItem.priceQuantity.toString(),
                }
            );
            this.summaryFacade.updatedPriceEstimateLineItems(updatedPriceEstimateLineItems);
          },
          (_) => {
            this.summaryFacade.updatedPriceEstimateLineItems([]);
          }
        );
    } else {
      this.summaryFacade.updatedPriceEstimateLineItems([]);
    }
  }
}
