import { Injectable } from "@angular/core";
import { LuckinsSearchProvider } from "./luckins-search-provider.adapter";
import { LuckinsSearchService } from "@hcworkspace/shared/content-providers/luckins/data-access";

@Injectable({ providedIn: 'root' })
export class LuckinsIghSearchProvider extends LuckinsSearchProvider {
  filterCategoriesSupported = false;

  constructor(luckinsSearchService: LuckinsSearchService) {
    super(luckinsSearchService);
  }
}