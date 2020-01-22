import { LuckinsSearchService, LuckinsCustomer } from '@hcworkspace/luckinsmodule';
import { StateService } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class PersistStateService extends StateService {
  constructor(private luckinsService: LuckinsSearchService) {
    super();
  }
  createCustomer(name: string): Observable<LuckinsCustomer> {
    return this.luckinsService.createCustomer(name);
  }
}
