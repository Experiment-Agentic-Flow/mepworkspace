import { Injectable } from '@angular/core';
import { LuckinsSearchService } from '../services/luckins-search.service';
import { LuckinsSearchAdapter } from './luckins-search.adapter';

@Injectable({ providedIn: 'root' })
export class LuckinsIghSearchAdapter extends LuckinsSearchAdapter {
  filterCategoriesSupported = false;

  constructor(luckinsSearchService: LuckinsSearchService) {
    super(luckinsSearchService);
  }
}
