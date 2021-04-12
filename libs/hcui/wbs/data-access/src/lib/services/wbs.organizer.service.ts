import { LogsFacade } from '@hcworkspace/logger';
import { from, Observable } from 'rxjs';
import { WbsConfig } from './../config/wbsConfig';
import { Inject, Injectable } from '@angular/core';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { OrganizerClient } from './organizer.client';
import * as TC from 'trimble-connect-sdk';
import {
  CreateNodeRequest,
  CreateTreeRequest,
  ListNodesResponse,
  ListTreesResponse,
  NodeResponse,
} from 'trimble-connect-sdk';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class WbsOrganizerService {
  constructor(
    @Inject(WbsConfig) private wbsConfig: WbsConfig,
    private organizerClient: OrganizerClient,
    private logsFacade: LogsFacade,
    private translocoService: TranslocoService
  ) {}

  createCustomerForest(forestId: string, treeId: string): Observable<TC.ServiceResponse<WbsTreeResponse>> {
    this.validateConfiguration();
    this.validateWbsReferenceTreeId(treeId);

    forestId = `${forestId}_${this.wbsConfig.environmentType}`;
    const treeName = 'Work Breakdown';

    return this.createTree(forestId, treeId, treeName);
  }

  createTree(forestId: string, treeId: string, treeName: string): Observable<TC.ServiceResponse<WbsTreeResponse>> {
    this.validateConfiguration();
    this.validateWbsReferenceTreeId(treeId);

    const treeRequest: CreateTreeRequest = {
      id: treeId,
      type: 'MEP Estimation WBS',
      name: treeName,
      policy: {
        statements: [
          {
            effect: 'Allow',
            principal: '*',
            action: '*',
            resource: '*',
          },
        ],
      },
    };

    const createTreeResult = this.organizerClient.createTree(forestId, treeRequest) as Promise<
      TC.ServiceResponse<WbsTreeResponse>
    >;
    return from(createTreeResult);
  }

  createNode(wbsNode: WbsNode): Observable<TC.ServiceResponse<NodeResponse>> {
    const nodeRequest: CreateNodeRequest = {
      id: null,
      name: wbsNode.nodeName,
    };
    return from(this.organizerClient.createNode(wbsNode.forestId, wbsNode.treeId, nodeRequest));
  }

  listNodes(forestId: string, treeId: string): Observable<TC.ServiceResponse<ListNodesResponse>> {
    return from(this.organizerClient.listNodes(forestId, treeId));
  }

  listTrees(forestId: string): Observable<TC.ServiceResponse<ListTreesResponse>> {
    return from(this.organizerClient.listTrees(forestId));
  }

  private validateConfiguration() {
    if (this.organizerClient.config.credentials?.token == null) {
      const errorMessage =  this.translocoService.translate('workBreakdownStructure.workBreakdownData.requestAuthenticateWithWorkBreakdownFailed');
      this.logsFacade.saveLog(errorMessage, 'error');
      throw new Error(errorMessage);
    }
  }

  private validateWbsReferenceTreeId(treeId) {
    if (!treeId) {
      throw new Error( this.translocoService.translate('workBreakdownStructure.workBreakdownData.referenceDataCategory'));
    }
  }
}
