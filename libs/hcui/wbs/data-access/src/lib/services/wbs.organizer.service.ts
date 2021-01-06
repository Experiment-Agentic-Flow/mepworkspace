import { WbsFacade } from './../+state/wbs.facade';
import { LogsFacade } from '@hcworkspace/logger';
import { from, Observable } from 'rxjs';
import { WbsConfig } from './../config/wbsConfig';
import { Inject, Injectable } from '@angular/core';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { OrganizerClient } from './organizer.client';
import * as TC from 'trimble-connect-sdk';
import { CreateTreeRequest } from 'trimble-connect-sdk';
import { filter, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class WbsOrganizerService {
  wbsReferenceTreeName = 'Work Breakdown';
  wbsReferenceTreeId: string;
  constructor(
    @Inject(WbsConfig) private wbsConfig: WbsConfig,
    private organizerClient: OrganizerClient,
    private logsFacade: LogsFacade,
    private wbsFacade: WbsFacade
  ) 
  {
    this.wbsFacade.getReferenceDataTree(this.wbsReferenceTreeName).pipe(
      filter(data => data != null),
      take(1)).subscribe(data => this.wbsReferenceTreeId = data.treeId );
  }

  createCustomerForest(forestId: string): Observable<TC.ServiceResponse<WbsTreeResponse>> {

    this.validateConfiguration();
    this.validateWbsReferenceTreeId(this.wbsReferenceTreeId);

    const treeRequest: CreateTreeRequest = {
      id: this.wbsReferenceTreeId, //use here the treeId from WBS Reference Data Trimble Forest WBS Tree
      type: 'MEP Estimation WBS',
      name: this.wbsReferenceTreeName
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

  private validateWbsReferenceTreeId(treeId) {
    if (!treeId) {
      throw new Error('Workbreakdown Reference Tree Id is not defined');
    }
  }
}
