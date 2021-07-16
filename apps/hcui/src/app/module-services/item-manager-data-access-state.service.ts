import { combineLatest, Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/item-manager/data-access';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';


@Injectable({ providedIn: 'root' })
export class ItemManagerDataAccessStateService extends StateService {

  constructor(private luckinsService: LuckinsSearchService) {
    super();
  }

  getLuckinsItemDetails(itemId): Observable<any>{
    return this.luckinsService.getItemDetails(itemId);
  }

}