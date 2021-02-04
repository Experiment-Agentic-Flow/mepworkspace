import { map, filter } from 'rxjs/operators';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { Injectable } from '@angular/core';
import { PicklistsFacade, CreateJobItemModel } from '@hcworkspace/hcui/picklist/data-access';
import { TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { ItemLibrarySearchService } from '@hcworkspace/hcui/content-providers/item-library/data-access';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
@Injectable({
  providedIn: 'root'
})
export class CreateCustomItemService {
  constructor(
    public picklistFacade: PicklistsFacade,
    private luckinsSearchService: LuckinsSearchService,
    private topazSearchService: TopazSearchService,
    private itemLibrarySearchService: ItemLibrarySearchService
  ) {
  }

  createNewCustomItem(item: CreateJobItemModel) {
    item.pricePerUnit = item.pricePerUnit || "1";
    this.picklistFacade.createNewJobItem(item);
  }

  createCustomItemFromCatalog(itemId: string, catalogKey: string) {
    console.log(catalogKey);
    switch (catalogKey) {
      case 'building-data':
        this.createBuildingDataItem(itemId);
        break;
      case 'item-library':
        this.createItemLibraryItem(itemId);
        break;
      case 'luckins':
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

  private createBuildingDataItem(itemId: string) {
    this.picklistFacade.createNewBDItem(itemId);
  }

  private createLuckinsItem(itemId: string, includeProduct: boolean) {
    this.luckinsSearchService
      .getItemDetails(itemId)
      .pipe(
        filter(details => !!details),
        map(luckinsFitting => {
          const item: CreateJobItemModel = <any>{
            itemName: luckinsFitting.basicDetails.shortDescription,
            size: luckinsFitting.sizesString[0],
            shortDescription: luckinsFitting.sizes[0]?.priceUnit, // item becomes length-based when the shortDescription contains a value of "M"
            pricePerUnit: luckinsFitting.sizes[0]?.priceQuantity?.toString(),
            fittingEntryId: luckinsFitting.tsiItemCode,
            luckinsManufacturerName: luckinsFitting.manufacturerName,
            catalogueNumber: luckinsFitting.basicDetails.catalogueNumber,
            materialName: luckinsFitting.materialName
          };

          if (includeProduct) {
            item.product = luckinsFitting.basicDetails.product;
          }
          console.dir(luckinsFitting);
          return item;
        })
      )
      .subscribe(item => {
        this.picklistFacade.createNewJobItem(item);
      });
  }

  private createTopazItem(itemId: string) {
    this.topazSearchService.getItemDetails(itemId).pipe(
      filter(details => !!details),
      map(topazFitting => {
        console.log(topazFitting);
        const item: CreateJobItemModel = <any>{
          itemName: topazFitting.longDescription,
          size: topazFitting.size,
          shortDescription: topazFitting.measureType || undefined,
          laborHours: topazFitting.trimbleLabor,
          unitPrice: topazFitting.usPrice,
          fittingEntryId: itemId,
          luckinsManufacturerName: topazFitting.manufacturerName,
          catalogueNumber: topazFitting.usCatalogueNumber,
          product: topazFitting.product,
          pricePerUnit: topazFitting.pricePerUnit,
          catalog: Catalog.Topaz,
        };
        return item;
      })
    )
      .subscribe(item => {
        this.picklistFacade.createNewJobItem(item);
      });
  }

  private createItemLibraryItem(itemId: string) {
    this.itemLibrarySearchService.getItemDetails(itemId)
      .pipe(
        filter(details => !!details),
        map(itemLibraryItem => {
          const item: CreateJobItemModel = <any>{
            itemName: itemLibraryItem.description,
            size: itemLibraryItem.sizeString,
            shortDescription: itemLibraryItem.quantityIs?.toString() === "0" ? "Count" : "Length",
            pricePerUnit: itemLibraryItem.pricePer,
            fittingEntryId: itemLibraryItem.id,
            luckinsManufacturerName: itemLibraryItem.manufacturer,
            catalogueNumber: itemLibraryItem.catalogNumber,
            laborHours: itemLibraryItem.labor,
            unitPrice: itemLibraryItem.price,
            product: itemLibraryItem.itemType,
            materialName: itemLibraryItem.material,
            catalog: Catalog.Custom,
          };
          return item;
        })
      )
      .subscribe(item => {
        this.picklistFacade.createNewJobItem(item);
      });
  }
}