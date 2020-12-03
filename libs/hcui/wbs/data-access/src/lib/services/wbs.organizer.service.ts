import { MepAuthApi } from '@hcworkspace/mepauthenticate';
import { Injectable } from '@angular/core';
import { map, take } from 'rxjs/operators';
import * as TC from 'trimble-connect-sdk';
import { CreateTreeRequest, TreeResponse } from 'trimble-connect-sdk';

@Injectable({
  providedIn: 'root'
})
export class WbsOrganizerService {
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
          this.orgClientEU.config.region = 'eu-west-1';
        })
      )
      .subscribe();
  }

  createCustomerForest(customerId: string): Promise<TC.ServiceResponse<TreeResponse>> {
    const customerForestName = `mepwbscustomer${customerId}`;
    const treeRequest: CreateTreeRequest = {
      id: null,
      type: 'wbs',
      name: 'Work Breakdown'
    };
    return this.orgClientEU.createTree(customerForestName, treeRequest);
  }
}
