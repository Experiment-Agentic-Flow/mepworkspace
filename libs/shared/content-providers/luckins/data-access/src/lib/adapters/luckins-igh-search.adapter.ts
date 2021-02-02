import { Injectable } from "@angular/core";
import { LuckinsSearchAdapter, LuckinsSearchService } from "@hcworkspace/shared/content-providers/luckins/data-access";

@Injectable({ providedIn: 'root' })
export class LuckinsIghSearchAdapter extends LuckinsSearchAdapter {
  filterCategoriesSupported = false;

  constructor(luckinsSearchService: LuckinsSearchService) {
    super(luckinsSearchService);
  }
}