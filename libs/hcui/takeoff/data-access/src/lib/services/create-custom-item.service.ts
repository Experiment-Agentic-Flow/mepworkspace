import { StateService } from '../application-services/state.service';
import { take, map, filter } from 'rxjs/operators';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { Injectable } from '@angular/core';
import { PicklistsFacade, CreateJobItemModel } from '@hcworkspace/hcui/picklist/data-access';
import { TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { combineLatest } from 'rxjs';
import { DiscriminatorIndustry, Catalog } from '@hcworkspace/data-models/estimate-models';
import { ContentProviderFacade } from '@hcworkspace/shared/content-search/data-access';
import { ItemLibrarySearchService } from '@hcworkspace/hcui-content-providers/item-library/data-access';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root'
})
export class CreateCustomItemService {
  constructor(
    private takeoffStateService: StateService,
    public picklistFacade: PicklistsFacade,
    private luckinsSearchService: LuckinsSearchService,
    private estimatesFacade: EstimatesFacade,
    private topazSearchService: TopazSearchService,
    private contentProviderFacade: ContentProviderFacade,
    private itemLibrarySearchService: ItemLibrarySearchService,
    private translocoService: TranslocoService
  ) {}

  createCustomItemFromCatalog(itemId: string) {
    combineLatest([this.takeoffStateService.isUkLicense$, this.takeoffStateService.isCHLicense$, 
      this.estimatesFacade.selectedEstimates$, this.contentProviderFacade.selectedContentProvider$])
      .pipe(take(1))
      .subscribe(([isUkLicense, isCHLicense, selectedEstimate, selectedContentProvider]) => {

        if (selectedContentProvider.searchProvider.constructor.name === "ItemLibrarySearchProvider"){
          this.createItemLibraryCustomItem(itemId);
        }
        else{
          if (isUkLicense || isCHLicense) {
            this.createLuckinsCustomItem(itemId, isUkLicense);
          }
          else if (selectedEstimate.industry === DiscriminatorIndustry.Electrical) {
            this.createTopazCustomItem(itemId);
          }
          else {
            this.createBuildingDataCustomItem(itemId);
          }
        }
      });
  }

  createNewCustomItem(item: CreateJobItemModel) {
    item.pricePerUnit = item.pricePerUnit || "1";
    this.picklistFacade.createNewJobItem(item);
  }

  private createBuildingDataCustomItem(id: string) {
    this.picklistFacade.createNewBDItem(id);
  }

  private createLuckinsCustomItem(id: string, isUkLicense: boolean) {
    this.luckinsSearchService
      .getItemDetails(id)
      .pipe(
        filter(details => !!details),
        map(luckinsFitting => {
          const item: CreateJobItemModel = <any>{
            itemName: luckinsFitting.basicDetails.shortDescription,
            size: luckinsFitting.sizesString[0],
            // item is marked as length based if the shortDescription contains a value of "M". This needs to re-worked to be sensible.
            shortDescription: luckinsFitting.sizes[0]?.priceUnit,
            pricePerUnit: luckinsFitting.sizes[0]?.priceQuantity?.toString(),
            fittingEntryId: luckinsFitting.tsiItemCode,
            luckinsManufacturerName: luckinsFitting.manufacturerName,
            catalogueNumber: luckinsFitting.basicDetails.catalogueNumber
          };
          if(isUkLicense) {
            item.product = luckinsFitting.basicDetails.product;
          }
          return item;
        })
      )
      .subscribe(item => {
        this.picklistFacade.createNewJobItem(item);
      });
  }

  private createTopazCustomItem(id: string) {
    this.topazSearchService.getItemDetails(id).pipe(
      filter(details => !!details),
      map(topazFitting => {

        const {
          longDescription: itemName,
          size,
          measureType: shortDescription,
          trimbleLabor: laborHours,
          usPrice: unitPrice,
          manufacturerName: luckinsManufacturerName,
          usCatalogueNumber: catalogueNumber,
          product,
          pricePerUnit

        } = topazFitting;

        const item: CreateJobItemModel = <any>{
          itemName,
          size,
          shortDescription: shortDescription || undefined,
          laborHours,
          unitPrice,
          fittingEntryId: id,
          luckinsManufacturerName,
          catalogueNumber,
          catalog: Catalog.Topaz,
          product,
          pricePerUnit
        };
        return item;
      })
    )
    .subscribe(item => {
      this.picklistFacade.createNewJobItem(item);
    });
  }

  private createItemLibraryCustomItem(id: string) {
    this.itemLibrarySearchService.getItemDetails(id)
    .pipe(
      filter(details => !!details),
      map(itemLibraryItem => {
        const item: CreateJobItemModel = <any>{
          itemName: itemLibraryItem.description,
          size: itemLibraryItem.sizeString,         
          shortDescription: itemLibraryItem.quantityIs?.toString()  === "0" ? "Count" : "Length",
          pricePerUnit: itemLibraryItem.pricePer,
          fittingEntryId: itemLibraryItem.id,
          luckinsManufacturerName: itemLibraryItem.manufacturer,
          laborHours: itemLibraryItem.labor,
          unitPrice: itemLibraryItem.price,
          catalog: Catalog.Custom,
          product: itemLibraryItem.itemType,
          materialName: itemLibraryItem.material
        };
        return item;
      })
    )
    .subscribe(item => {
      this.picklistFacade.createNewJobItem(item);
    });
  }
}