import { map, filter, take } from 'rxjs/operators';
import { LuckinsSearchService } from '@hcworkspace/hcui/content-provider/luckins/data-access';
import { Injectable } from '@angular/core';
import { PicklistsFacade, CreateJobItemModel } from '@hcworkspace/hcui/legacy/picklist/data-access';
import { TopazSearchService } from '@hcworkspace/hcui/content-providers/topaz-component/data-access';
import { ItemLibrarySearchService } from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../application-services/state.service';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { Region } from '@hcworkspace/shared/application-settings/model';

@Injectable({
  providedIn: 'root',
})
export class CreateCustomItemService {

  contentViewType: ContentViewType;
  region: Region;

  constructor(
    public picklistFacade: PicklistsFacade,
    private luckinsSearchService: LuckinsSearchService,
    private topazSearchService: TopazSearchService,
    private itemLibrarySearchService: ItemLibrarySearchService,
    private stateService: StateService
  ) {
    stateService.contentViewType$.pipe(take(1)).subscribe(res => this.contentViewType = res);
    stateService.region$.pipe(take(1)).subscribe(res => this.region = res);
  }

  createNewCustomItem(item: CreateJobItemModel) {
    item.pricePerUnit = item.pricePerUnit || '1';
    this.picklistFacade.createNewJobItem(item);
  }

  createCustomItemFromCatalog(itemId: string, catalogKey: string) {

    if(catalogKey !== 'item-library') {
      if(this.contentViewType === ContentViewType.UK && this.region === 'UK') {
        catalogKey = 'luckins-uk';
      }
  
      if(this.contentViewType === ContentViewType.Swiss && this.region === 'CH') {
        catalogKey = 'luckins-igh';
      }
  
      if(this.contentViewType === ContentViewType.NAElectrical && this. region === 'US') {
        catalogKey = 'topaz-electrical-us';
      }

      if(this.contentViewType === ContentViewType.NAElectrical && this. region === 'CA') {
        catalogKey = 'topaz-electrical-ca';
      }

      if(this.contentViewType === ContentViewType.NAMechanical && (this.region === 'US' || this.region === 'CA')) {
        catalogKey = 'building-data';
      }
    }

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

  private createBuildingDataItem(itemId: string) {
    this.picklistFacade.createNewBDItem(itemId);
  }

  private createLuckinsItem(itemId: string, includeProduct: boolean) {
    this.luckinsSearchService
      .getItemDetails(itemId)
      .pipe(
        filter((details) => !!details),
        map((luckinsFitting) => {
          const item: CreateJobItemModel = <any>{
            itemName: luckinsFitting.basicDetails.shortDescription,
            size: luckinsFitting.sizesString[0],
            shortDescription: luckinsFitting.sizes[0]?.priceUnit, // item becomes length-based when the shortDescription contains a value of "M"
            pricePerUnit: luckinsFitting.sizes[0]?.priceQuantity?.toString(),
            fittingEntryId: luckinsFitting.tsiItemCode,
            luckinsManufacturerName: luckinsFitting.manufacturerName,
            catalogueNumber: luckinsFitting.basicDetails.catalogueNumber,
            materialName: luckinsFitting.materialName,
          };

          if (includeProduct) {
            item.product = luckinsFitting.basicDetails.product;
          }
          return item;
        })
      )
      .subscribe((item) => {
        this.picklistFacade.createNewJobItem(item);
      });
  }

  private createTopazItem(itemId: string) {
    this.topazSearchService
      .getItemDetails(itemId)
      .pipe(
        filter((details) => !!details),
        map((topazFitting) => {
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
      .subscribe((item) => {
        this.picklistFacade.createNewJobItem(item);
      });
  }

  private createItemLibraryItem(itemId: string) {
    this.itemLibrarySearchService
      .getItemDetails(itemId)
      .pipe(
        filter((details) => !!details),
        map((itemLibraryItem) => {
          const item: CreateJobItemModel = <any>{
            itemName: itemLibraryItem.description,
            size: itemLibraryItem.sizeString,
            shortDescription: itemLibraryItem.quantityIs?.toString() === '0' ? 'Count' : 'Length',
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
      .subscribe((item) => {
        this.picklistFacade.createNewJobItem(item);
      });
  }
}
