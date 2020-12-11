import { filter } from 'rxjs/operators';
import { WbsConfig } from './../config/wbsConfig';
import { Inject, Injectable } from '@angular/core';
import * as TC from 'trimble-connect-sdk';
import { CreateTreeRequest } from 'trimble-connect-sdk';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { WbsStateService } from '../application-services/wbs-state.service';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class WbsOrganizerService {
  orgClient: TC.Organizer;

  constructor(@Inject(WbsConfig) private wbsConfig: WbsConfig, private stateService: WbsStateService) {
    this.stateService.accessToken$
      .pipe(
        filter(token => !(token == null)),
        map(token => {
          const serviceCredentials = new TC.ServiceCredentials();
          serviceCredentials.token = token;

          this.orgClient = new TC.Organizer({
            credentials: serviceCredentials
          });

          this.orgClient.config.credentials = { token: token };
          this.orgClient.config.serviceUri = this.wbsConfig.organizerURI;
        })
      )
      .subscribe();
  }

  createCustomerForest(forestId: string): Promise<TC.ServiceResponse<WbsTreeResponse>> {
    const treeRequest: CreateTreeRequest = {
      id: null, //use here the treeId from WBS Reference Data Trimble Forest WBS Tree
      type: 'MEP Estimation WBS',
      name: 'Work Breakdown'
    };
    forestId = `${forestId}_${this.wbsConfig.environmentType}`;
    return this.orgClient.createTree(forestId, treeRequest) as Promise<TC.ServiceResponse<WbsTreeResponse>>;
  }
}
