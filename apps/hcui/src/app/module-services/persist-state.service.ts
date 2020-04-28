import { LuckinsSearchService } from '@hcworkspace/luckinsmodule';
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
  createLuckinsCustomer(name: string): Observable<string> {
    return this.luckinsService.createCustomer(name);
  }

  createContractManagementDb(): Observable<boolean> {
    return this.luckinsService.createContractManagementDb();
  }
}
