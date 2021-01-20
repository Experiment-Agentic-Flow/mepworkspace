import { Inject, Injectable } from '@angular/core';
import { filter, map } from 'rxjs/operators';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ItemLibrarySearchService } from '@hcworkspace/hcui/content-providers/item-library/data-access';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import { EstimateLineItem } from '../models/estimate-line-item';
import { Observable } from 'rxjs';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class EstimateLineItemService {

  headers = { headers: { 'No-Toast-On-Error': 'true' } };

  constructor(
    @Inject(EstimateTakeoffConfig) private takeoffConfig: EstimateTakeoffConfig,
    private httpClient: HttpClient,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private itemLibrarySearchService: ItemLibrarySearchService,
    private luckinsSearchService: LuckinsSearchService,
    private topazSearchService: TopazSearchService
  ) {}


  addItem(estimateItem: EstimateLineItem): Observable<EstimateLineItem> {
    return this.httpClient.post<EstimateLineItem>(this.takeoffConfig.estimateLineItemURI, estimateItem, this.headers);
  }

  createEstimateLineItemFromCatalog(itemId: string, catalogKey: string) {
    switch (catalogKey) {
      case 'building-data':
        this.createBuildingDataItem(itemId);
        break;
      case 'item-library':
        this.createItemLibraryItem(itemId);
        break;
      case 'luckins-uk':
      case 'luckins-igh':
        this.createLuckinsItem(itemId);
        break;
      case 'topaz-electrical-us':
      case 'topaz-electrical-ca':
        this.createTopazItem(itemId);
        break;
    }
  }

  private createBuildingDataItem(itemId: string) {
    //TODO: HON-7145
    return undefined;
  }

  private createItemLibraryItem(itemId: string) {
    this.itemLibrarySearchService.getItemDetails(itemId)
      .pipe(
        filter(details => !!details),
        map(itemLibraryItem => {
          const item = <EstimateLineItem>{
            id: '',
            catalog: Catalog.Custom,
            catalogueNumber: '', //unsure optional can be placed here
            discountMultiplier: 1,
            estimateId: 'test', //TODO
            itemId: itemId,
            itemDescription: itemLibraryItem.description,
            itemType: itemLibraryItem.itemType,
            labor: itemLibraryItem.labor,
            laborTotal: 0,
            manufacturer: itemLibraryItem.manufacturer,
            material: itemLibraryItem.material,
            netPrice: 0,
            priceTotal: 0,
            priceLaborUnit: itemLibraryItem.pricePer,
            size:  itemLibraryItem.sizeString,
            sizes: [],
            unitPrice: itemLibraryItem.price,
            quantity: 0,
          };

          return item;
        })
      )
      .subscribe(item => {
        this.estimateTakeoffFacade.setSelectedEstimateLineItem(item);
      });
  }

  private createLuckinsItem(itemId: string) {
    this.luckinsSearchService
      .getItemDetails(itemId)
      .pipe(
        filter(details => !!details),
        map(luckinsFitting => {
          const item = <EstimateLineItem>{
            id: '',
            catalog: Catalog.Luckins,
            catalogueNumber: luckinsFitting.basicDetails.catalogueNumber,
            discountMultiplier: 1,
            estimateId: 'test', //TODO
            itemId: itemId,
            itemDescription: luckinsFitting.basicDetails.shortDescription,
            itemType: luckinsFitting.tsiItemCode,
            labor: luckinsFitting.basicDetails.installationTime,
            laborTotal: 0,
            manufacturer: luckinsFitting.manufacturerName,
            material: luckinsFitting.materialName,
            netPrice: 0,
            priceTotal: 0,
            priceLaborUnit: luckinsFitting.sizes[0]?.priceUnit,
            size:  luckinsFitting.sizesString[0],
            sizes: [],
            unitPrice: 0, //TODO
            quantity: 0,
          };

          return item;
        })
      )
      .subscribe(item => {
        this.luckinsSearchService.getItemPrice(item.itemId); //TODO: get right price, do the pipe thingy
        this.estimateTakeoffFacade.setSelectedEstimateLineItem(item);
      });
  }

  private createTopazItem(itemId: string) {
    this.topazSearchService
      .getItemDetails(itemId)
      .pipe(
        filter(details => !!details),
        map(topazFitting => {
          const item = <EstimateLineItem>{
            id: '',
            catalog: Catalog.Topaz,
            catalogueNumber: topazFitting.usCatalogueNumber,
            discountMultiplier: 1,
            estimateId: 'test', //TODO
            itemId: itemId,
            itemDescription: topazFitting.longDescription,
            itemType: topazFitting.itemType,
            labor: 0,
            laborTotal: 0,
            manufacturer: topazFitting.manufacturerName,
            material: topazFitting.materialName,
            netPrice: 0,
            priceTotal: 0,
            priceLaborUnit: topazFitting.laborUnit,
            size:  topazFitting.size,
            sizes: [],
            unitPrice: topazFitting.usPrice,
            quantity: 0,
          };

          const numericLabor = parseFloat(topazFitting.trimbleLabor);
          if (numericLabor) {
            item.labor = numericLabor;
          }

          return item;
        })
      )
      .subscribe(item => {
        this.estimateTakeoffFacade.setSelectedEstimateLineItem(item);
      });
  }
}
