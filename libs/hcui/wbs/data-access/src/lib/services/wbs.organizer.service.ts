import { WbsConfig } from './../config/wbsConfig';
import { MepAuthApi } from '@hcworkspace/mepauthenticate';
import { Inject, Injectable } from '@angular/core';
import * as TC from 'trimble-connect-sdk';
import { CreateTreeRequest } from 'trimble-connect-sdk';
import { WbsTreeResponse } from '../models/wbsTreeResponse';

@Injectable({
  providedIn: 'root'
})
export class WbsOrganizerService {
  orgClient: TC.Organizer;

  constructor(@Inject(WbsConfig) private wbsConfig: WbsConfig, private mepAuthService: MepAuthApi) {
    //TODO: add token$ this using state service for data-access
    //TODO: try pipe with filter instead of subscribe?
    this.mepAuthService.token$.subscribe(token => {
      const serviceCredentials = new TC.ServiceCredentials();
      serviceCredentials.token = token;

      this.orgClient = new TC.Organizer({
        credentials: serviceCredentials
      });

      this.orgClient.config.credentials = { token: token };
      this.orgClient.config.serviceUri = this.wbsConfig.organizerURI;
    });
  }

  createCustomerForest(forestId: string): Promise<TC.ServiceResponse<WbsTreeResponse>> {
    const treeRequest: CreateTreeRequest = {
      id: null, //use here the treeId from WBS Reference Data Trimble Forest WBS Tree
      type: 'MEP Estimation WBS',
      name: 'Work Breakdown'
    };
    return this.orgClient.createTree(forestId, treeRequest) as Promise<TC.ServiceResponse<WbsTreeResponse>>;
  }
}
