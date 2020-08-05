import { StateService } from '../application-services/state.service';
import { take, map, filter } from 'rxjs/operators';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { Injectable } from '@angular/core';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { PicklistsFacade, CreateJobItemModel, FittingDetail, CreateCustomTopazItemModel } from '@hcworkspace/hcui/picklist/data-access';
import { TopazSearchService } from "@hcworkspace/shared/content-providers/topaz/data-access";
import { EstimatesFacade } from "@hcworkspace/hcui/estimates/data-access";
import { combineLatest } from 'rxjs';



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
        const item: CreateCustomTopazItemModel = <CreateCustomTopazItemModel>{
          fittingEntryID: id,
          industry: 'Electrical',
          fittingDetail: <FittingDetail>{
           fittingEntryID: id, 
           longDescription: topazFitting.longDescription,
           shortDescription: topazFitting.priceUnit,
            manufacturerName: topazFitting.manufacturerName,
            sizesString: ["No Size"],
            materialName: "",
            product: 'Custom Item',
            sizes: [
              {        
                calculatedPriceUnit: topazFitting.priceUnit,
                nominalSize: topazFitting.size,
                decSizes: [],
                sizeID: 0,
                stdLaborHours: 0,
                stdLaborID: 1,
                weightImperial: 0,
                weightMetric: 0                
              },
     
            ]
          }
          
        };
        return item;
      })
    )
    .subscribe(item => {
      this.picklistFacade.createNewTopazItem(item);
    });
  }
}
