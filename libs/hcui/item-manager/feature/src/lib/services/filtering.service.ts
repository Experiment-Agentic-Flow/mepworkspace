import { Injectable } from '@angular/core';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { combineLatest, merge, Observable } from 'rxjs';
import { map, switchMap, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

enum FilterKey {
  Estimate,
  MissingLabor,
  MissingPrice,
  PriceUpdate,
  And,
}
interface FilterInfo {
  key: FilterKey;
  isActive: boolean;
  filter: string | any[];
}

@Injectable({
  providedIn: 'root',
})
export class FilteringService {
  filter$: Observable<string | any[]>;

  constructor(private stateService: StateService, private itemManagerFacade: ItemManagerFacade) {

  }
}
