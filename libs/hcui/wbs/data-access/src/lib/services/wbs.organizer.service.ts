import { LogsFacade } from '@hcworkspace/logger';
import { from, Observable, throwError } from 'rxjs';
import { WbsConfig } from './../config/wbsConfig';
import { Inject, Injectable } from '@angular/core';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { OrganizerClient } from './organizer.client';
import * as TC from 'trimble-connect-sdk';
import {
  ChangeNodeRequest,
  ChangesetOptions,
  CreateNodeRequest,
  CreateTreeRequest,
  ListNodesOptions,
  ListNodesResponse,
  ListTreesResponse,
  NodeResponse,
  OrgChangesetRequest,
  OrgChangesetResponseInline,
  UpdateNodeRequest,
} from 'trimble-connect-sdk';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { switchMap, catchError, concatMap } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class WbsOrganizerService {
  constructor(
    @Inject(WbsConfig) private wbsConfig: WbsConfig,
    private organizerClient: OrganizerClient,
    private logsFacade: LogsFacade,
    private translocoService: TranslocoService,
    private httpClient: HttpClient
  ) {}

  bulkUpdateNodes(
    wbsNodes: WbsNode[],
    forestId: string,
    treeId: string
  ): Observable<TC.ServiceResponse<OrgChangesetResponseInline>> {
    const changeNodeRequestList: ChangeNodeRequest[] = wbsNodes.map((node) => {
      const changeNode: ChangeNodeRequest = <CreateNodeRequest | UpdateNodeRequest>{
        id: node.id,
        deleted: node.deleted,
        name: node.nodeName,
      };

      if (node.isDefaultNodeCopy) {
        changeNode.metadata = { isDefaultNodeCopy: true };
      }

      return changeNode;
    });

    const changesetRequest: OrgChangesetRequest = {
      nodes: changeNodeRequestList,
    };
    const params: ChangesetOptions = {
      fields: 'metadata',
    };

    const changesetResult = this.organizerClient.changeset(forestId, treeId, changesetRequest, params) as Promise<
      TC.ServiceResponse<OrgChangesetResponseInline>
    >;
    return from(changesetResult);
  }

  createCustomerForest(
    forestId: string,
    treeId: string,
    accountPolicyClaim: string
  ): Observable<TC.ServiceResponse<WbsTreeResponse>> {
    this.validateConfiguration();
    this.validateWbsReferenceTreeId(treeId);

    forestId = `${forestId}_${this.wbsConfig.environmentType}`;
    const treeName = 'Work Breakdown';

    return this.createTreeWithRetry(forestId, treeId, treeName, accountPolicyClaim);
  }

  //creates a tree using the account claim policy set with customer id in order to allow read/write operations only for users who are part of that customer
  createTree(
    forestId: string,
    treeId: string,
    treeName: string,
    accountPolicyClaim: string
  ): Observable<TC.ServiceResponse<WbsTreeResponse>> {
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
            principal: `account:${accountPolicyClaim}`,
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

  listNodes(
    forestId: string,
    treeId: string,
    deletedNodes: boolean
  ): Observable<TC.ServiceResponse<ListNodesResponse>> {
    const params: ListNodesOptions = {
      deleted: deletedNodes,
      fields: 'metadata',
    };
    return from(this.organizerClient.listNodes(forestId, treeId, params));
  }

  listTrees(forestId: string): Observable<TC.ServiceResponse<ListTreesResponse>> {
    return from(this.organizerClient.listTrees(forestId));
  }

  //Connect Organizer does not handle the activations and claims refresh when a user first request resources on organizer API and this cause authorization issues
  //A retry mechanism was introduced here to check if the user is unauthorized to perform list nodes operation
  //In case it is a 403 error, the calls to refresh Connect Activations and Claims Cache are done and an error set with 'retry' boolean on true is thrown (which will be handled in effect)
  //If there is another error, that error is thrown
  listNodesWithRetry(
    forestId: string,
    treeId: string,
    deletedNodes: boolean
  ): Observable<TC.ServiceResponse<ListNodesResponse>> {
    return this.listNodes(forestId, treeId, deletedNodes).pipe(
      catchError((error) => {
        if (error.response.status === 403) {
          return this.refreshConnectActivations()
            .pipe(concatMap(() => this.refreshClaimsCache()))
            .pipe(switchMap(() => throwError({ retry: true })));
        }
        return throwError(error);
      })
    );
  }

  //Connect Organizer does not handle the activations and claims refresh when a user first request resources on organizer API and this cause authorization issues
  //A retry mechanism was introduced here which checks if the user already contains a tree with the same id (there is the assumption that each forest should contain only unique trees based on the wbs reference data trees)
  //In case it is a 409 error (the tree already exists), it means the user was not authorized to access it on the first login so the calls to refresh Connect Activations and Claims Cache are done and an error set with 'retry' boolean on true is thrown (which will be handled in effect)
  //If there is another error, that error is thrown
  createTreeWithRetry(
    forestId: string,
    treeId: string,
    treeName: string,
    accountPolicyClaim: string
  ): Observable<TC.ServiceResponse<WbsTreeResponse>> {
    return this.createTree(forestId, treeId, treeName, accountPolicyClaim).pipe(
      catchError((error) => {
        if (error.response.status === 409) {
          return this.refreshConnectActivations()
            .pipe(concatMap(() => this.refreshClaimsCache()))
            .pipe(switchMap(() => throwError({ retry: true })));
        }
        return throwError(error);
      })
    );
  }

  refreshClaimsCache() {
    return this.httpClient.get<any>(this.wbsConfig.organizerURI + 'me?refresh=true');
  }

  refreshConnectActivations() {
    return this.httpClient.get<any>(this.wbsConfig.connectEcomURI + 'activations?refresh=true');
  }

  private validateConfiguration() {
    if (this.organizerClient.config.credentials?.token == null) {
      const errorMessage = this.translocoService.translate(
        'workBreakdownStructure.workBreakdownData.requestAuthenticateWithWorkBreakdownFailed'
      );
      this.logsFacade.saveLog(errorMessage, 'error');
      throw new Error(errorMessage);
    }
  }

  private validateWbsReferenceTreeId(treeId) {
    if (!treeId) {
      throw new Error(
        this.translocoService.translate('workBreakdownStructure.workBreakdownData.referenceDataCategory')
      );
    }
  }
}
