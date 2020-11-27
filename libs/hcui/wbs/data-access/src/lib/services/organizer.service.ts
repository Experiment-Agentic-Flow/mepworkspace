import { MepAuthApi } from '@hcworkspace/mepauthenticate';
import { Injectable } from '@angular/core';
import { map, take } from 'rxjs/operators';
import * as TC from 'trimble-connect-sdk';
import { CreateTreeRequest } from 'trimble-connect-sdk';

@Injectable({
  providedIn: 'root'
})
export class OrganizerService {
  orgClientEU: TC.Organizer;

  constructor(private mepAuthService: MepAuthApi) {
    this.mepAuthService.token$
      .pipe(
        take(1),
        map(token => {
          const serviceCredentials = new TC.ServiceCredentials();
          serviceCredentials.token = token;

          this.orgClientEU = new TC.Organizer({
            credentials: serviceCredentials
          });

          this.orgClientEU.config.credentials = { token: token };
          this.orgClientEU.config.serviceUri = 'https://org-api.connect.trimble.com/v1/';
        })
      )
      .subscribe();
  }

  createCustomerForest(customerId: string) {
    const customerForestName = `mepwbscustomer-customerId-${customerId}`;
    const treeRequest: CreateTreeRequest = <any>{
      // id: null,
      // type: '',
      // policy : null,
      name: 'Work Breakdown'
    };
    return this.orgClientEU.createTree(customerForestName, treeRequest);
  }
}
