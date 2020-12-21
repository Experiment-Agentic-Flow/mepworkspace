import { LogsFacade } from '@hcworkspace/logger';
import { from, Observable } from 'rxjs';
import { WbsConfig } from './../config/wbsConfig';
import { Inject, Injectable } from '@angular/core';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { OrganizerClient } from './organizer.client';
import * as TC from 'trimble-connect-sdk';
import { CreateTreeRequest } from 'trimble-connect-sdk';

@Injectable({
  providedIn: 'root'
})
export class WbsOrganizerService {
  constructor(
    @Inject(WbsConfig) private wbsConfig: WbsConfig,
    private organizerClient: OrganizerClient,
    private logsFacade: LogsFacade
  ) {}

  createCustomerForest(forestId: string): Observable<TC.ServiceResponse<WbsTreeResponse>> {
    this.validateConfiguration();
    const treeRequest: CreateTreeRequest = {
      id: null, //use here the treeId from WBS Reference Data Trimble Forest WBS Tree
      type: 'MEP Estimation WBS',
      name: 'Work Breakdown'
    };

    forestId = `${forestId}_${this.wbsConfig.environmentType}`;
    const createTreeResult = this.organizerClient.createTree(forestId, treeRequest) as Promise<
      TC.ServiceResponse<WbsTreeResponse>
    >;
    return from(createTreeResult);
  }

  private validateConfiguration() {
    if (this.organizerClient.config.credentials?.token == null) {
      const errorMessage = 'WbsOrganizerService setup failed: Organizer Client credentials are not initialized!';
      this.logsFacade.saveLog(errorMessage, 'error');
      throw new Error(errorMessage);
    }
  }
}
