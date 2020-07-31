import { StateService } from "../application-services/state.service";
import { PicklistsFacade } from "@hcworkspace/persist";
import { take, map, filter } from "rxjs/operators";
import { LuckinsSearchService } from "@hcworkspace/shared/content-providers/luckins/data-access";
import { CreateJobItemModel, CreateCustomBDItemModel } from "@hcworkspace/data-models/estimate-models";
import { Injectable } from "@angular/core";
import { EstimatesFacade } from "@hcworkspace/hcui/estimates/data-access";
import { combineLatest } from "rxjs";
import { IndustryDefault } from "apps/hcui-e2e/common/resources/company-settings/company-settings.resources.json";
import { TopazSearchService } from "@hcworkspace/shared/content-providers/topaz/data-access";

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
        if(isEUContent) {
          this.createLuckinsCustomItem(itemId);
        }
        else if (selectedEstimate.industry === 'Electrical') {
          this.createTopazCustomItem(itemId)
        }
        else{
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
    this.luckinsSearchService.getItemDetails(id).pipe(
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
}