import { StateService } from '../application-services/state.service';
import { take, map, filter } from 'rxjs/operators';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { Injectable } from '@angular/core';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { PicklistsFacade, CreateJobItemModel, FittingDetail } from '@hcworkspace/hcui/picklist/data-access';
import { TopazSearchService } from "@hcworkspace/shared/content-providers/topaz/data-access";
import { EstimatesFacade } from "@hcworkspace/hcui/estimates/data-access";
import { combineLatest } from 'rxjs';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';



@Injectable({
  providedIn: 'root'
})
export class CreateCustomItemService {

  constructor(private takeoffStateService: StateService,
    public picklistFacade: PicklistsFacade,
    private luckinsSearchService: LuckinsSearchService,
    private estimatesFacade: EstimatesFacade,
    private topazSearchService: TopazSearchService
  ) {

  }

  createCustomItemFromCatalog(itemId: string) {
    combineLatest([this.takeoffStateService.isEUContent$, this.estimatesFacade.selectedEstimates$]).pipe(
      take(1))
      .subscribe(([isEUContent, selectedEstimate]) => {
        if (isEUContent) {
          this.createLuckinsCustomItem(itemId);
        }
        else if (selectedEstimate.industry === DiscriminatorIndustry.Electrical) {
          if (itemId) {
            this.createTopazCustomItem(itemId);
          }
        }
        else {
          this.createBuildingDataCustomItem(itemId);
        }
      });
  }

  createNewCustomItem(item: CreateJobItemModel) {
    this.picklistFacade.createNewJobItem(item);
  }

  private createBuildingDataCustomItem(id: string) {
    this.picklistFacade.createNewBDItem(id);
  }

  private createLuckinsCustomItem(id: string) {
    this.luckinsSearchService
      .getItemDetails(id)
      .pipe(
        filter(details => !!details),
        map(luckinsFitting => {
          const item: CreateJobItemModel = <any>{
            itemName: luckinsFitting.basicDetails.shortDescription,
            size: luckinsFitting.sizesString[0],
            shortDescription: luckinsFitting.sizes[0] != null ? luckinsFitting.sizes[0].calculatedPriceUnit : undefined,
            laborHours: undefined,
            unitPrice: undefined,
            fittingEntryId: luckinsFitting != null ? luckinsFitting.tsiItemCode : null,
            luckinsManufacturerName: luckinsFitting.manufacturerName,
            catalogueNumber: luckinsFitting.basicDetails.catalogueNumber
          };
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
        const item: CreateJobItemModel = <any>{
          itemName: topazFitting.longDescription,
          size: topazFitting.size,
          shortDescription: topazFitting.priceUnit || undefined,
          laborHours: topazFitting.trimbleLabor,
          unitPrice: topazFitting.usPrice,
          fittingEntryId: id,
          luckinsManufacturerName: topazFitting.manufacturerName,
          catalogueNumber: topazFitting.usCatalogueNumber
        };
        return item;

      })
    )
      .subscribe(item => {
        //uriEncode size
        item.size = encodeURIComponent(item.size);
        this.picklistFacade.createNewJobItem(item);
      });
  }

  regExpEscape(literal_string) {
    return literal_string.replace(/[-[\]{}()*+!<=:?.\/\\^$|#\s,]/g, '\\$&');
  }
}
