import { WbsConfig } from './../config/wbsConfig';
import { MepAuthApi } from '@hcworkspace/mepauthenticate';
import { Inject, Injectable } from '@angular/core';
import * as TC from 'trimble-connect-sdk';
import { CreateTreeRequest, TreeResponse } from 'trimble-connect-sdk';

@Injectable({
  providedIn: 'root'
})
export class WbsOrganizerService {
  orgClientEU: TC.Organizer;

  constructor(@Inject(WbsConfig) private wbsConfig: WbsConfig, private mepAuthService: MepAuthApi) {
    this.mepAuthService.token$.subscribe(token => {
      const serviceCredentials = new TC.ServiceCredentials();
      serviceCredentials.token = token;

      this.orgClientEU = new TC.Organizer({
        credentials: serviceCredentials
      });

      this.orgClientEU.config.credentials = { token: token };
      this.orgClientEU.config.serviceUri = this.wbsConfig.organizerURI;
      this.orgClientEU.config.region = 'eu-west-1';
    });
  }

  createCustomerForest(forestId: string): Promise<TC.ServiceResponse<TreeResponse>> {
    const treeRequest: CreateTreeRequest = {
      id: null,
      type: 'wbs',
      name: 'Work Breakdown'
    };
    return this.orgClientEU.createTree(forestId, treeRequest);
  }
}
