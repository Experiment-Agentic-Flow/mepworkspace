import { StateService } from "../application-services/state.service";
import { PicklistsFacade } from "@hcworkspace/persist";
import { take, map, filter } from "rxjs/operators";
import { LuckinsSearchService } from "@hcworkspace/shared/content-providers/luckins/data-access";
import { CreateJobItemModel } from "@hcworkspace/data-models/estimate-models";
import { Injectable } from "@angular/core";

@Injectable({
  providedIn: 'root'
})
export class CreateCustomItemService {

  constructor(private takeoffStateService: StateService, public picklistFacade: PicklistsFacade, private luckinsSearchService: LuckinsSearchService) {

  }

  createCustomItemFromCatalog(itemId: string) {
    this.takeoffStateService.isEUContent$.pipe(
      take(1),
    )
      .subscribe(isEUContent => {
        if(isEUContent) {
          this.createLuckinsCustomItem(itemId);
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
}