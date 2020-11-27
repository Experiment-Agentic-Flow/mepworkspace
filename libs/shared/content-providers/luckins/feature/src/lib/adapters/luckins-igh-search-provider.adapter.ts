import { Injectable } from "@angular/core";
import { LuckinsSearchProvider } from "./luckins-search-provider.adapter";
import { LuckinsSearchService } from "@hcworkspace/shared/content-providers/luckins/data-access";


//Igh using same as what we done in the LuckinsSearchProvider. 
//Only one difference there is no drilldown search. 
//So created class extended with LuckinsSearchProvider. 
//This way we can use LuckinsSearchProvider's members. Then we can modify some bit related with Igh like disabling drilldowns
@Injectable({ providedIn: 'root' })
export class LuckinsIghSearchProvider extends LuckinsSearchProvider {
  filterCategoriesSupported = false;
  providerType = "LuckinsIghSearchProvider";

  constructor(luckinsSearchService: LuckinsSearchService) {
    super(luckinsSearchService);
  }
}