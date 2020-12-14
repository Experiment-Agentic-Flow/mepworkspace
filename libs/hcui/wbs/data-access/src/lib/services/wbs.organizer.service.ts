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
  constructor(@Inject(WbsConfig) private wbsConfig: WbsConfig, private organizerClient: OrganizerClient) {}

  createCustomerForest(forestId: string): Promise<TC.ServiceResponse<WbsTreeResponse>> {
    const treeRequest: CreateTreeRequest = {
      id: null, //use here the treeId from WBS Reference Data Trimble Forest WBS Tree
      type: 'MEP Estimation WBS',
      name: 'Work Breakdown'
    };
    forestId = `${forestId}_${this.wbsConfig.environmentType}`;
    return this.organizerClient.createTree(forestId, treeRequest) as Promise<TC.ServiceResponse<WbsTreeResponse>>;
  }
}
