import { Injectable } from '@angular/core';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { filter, map } from 'rxjs/operators';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import { EstimateLineItem } from '../models/estimate-line-item';

@Injectable({
  providedIn: 'root'
})
export class EstimateLineItemService {
  constructor(
    private luckinsSearchService: LuckinsSearchService,
    private estimateTakeoffFacade: EstimateTakeoffFacade
  ) {}

  createEstimateLineItemFromCatalog(itemId: string, catalogKey: string) {
    switch (catalogKey) {
      case 'building-data':
        this.createBuildingDataItem(itemId);
        break;
      case 'item-library':
        this.createItemLibraryItem(itemId);
        break;
      case 'luckins-uk':
        this.createLuckinsItem(itemId, true);
        break;
      case 'luckins-igh':
        this.createLuckinsItem(itemId, false);
        break;
      case 'topaz-electrical-us':
      case 'topaz-electrical-ca':
        this.createTopazItem(itemId);
        break;
    }
  }

  private createLuckinsItem(itemId: string, includeProduct: boolean) {
    this.luckinsSearchService
      .getItemDetails(itemId)
      .pipe(
        filter(details => !!details),
        map(luckinsFitting => {
          const item = <EstimateLineItem>{
            id: '',
            estimateId: 'test', //TODO
            itemId: itemId,
            catalogueNumber: luckinsFitting.basicDetails.catalogueNumber,
            itemName: luckinsFitting.basicDetails.shortDescription,
            discountMultiplier: 1,

            labor: luckinsFitting.basicDetails.installationTime,

            priceLaborUnit: luckinsFitting.sizes[0]?.priceUnit,

            netPrice: 0,

            pricePerUnit: luckinsFitting.sizes[0]?.priceUnit,
            sizeId:  luckinsFitting.sizesString[0],
            quantity: 0,
            laborTotal: 0,
            unitPrice: 0
          };

          debugger;
          const item2 = {
            fittingEntryId: luckinsFitting.tsiItemCode,
            luckinsManufacturerName: luckinsFitting.manufacturerName,
          };
          if(includeProduct) {
            //item2.product = luckinsFitting.basicDetails.product;
          }
          return item;
        })
      )
      .subscribe(item => {
        this.estimateTakeoffFacade.setSelectedEstimateLineItem(item);
      });
  }

  private createTopazItem(itemId: string) {
    return undefined;
  }
  private createBuildingDataItem(itemId: string) {
    return undefined;
  }
  private createItemLibraryItem(itemId: string) {
    return undefined;
  }
}
