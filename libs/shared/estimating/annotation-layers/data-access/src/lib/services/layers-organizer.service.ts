import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  LayerNode,
  LayerTemplateTreeToCreate,
  LayerTemplateTreeToUpdate,
  LayerTreeResponse,
  LayerTreeToCreate,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Observable, defer, from, throwError } from 'rxjs';
import { catchError, concatMap, switchMap } from 'rxjs/operators';
import * as TC from 'trimble-connect-sdk';
import {
  ChangeNodeRequest,
  ChangesetOptions,
  NodeResponse,
  OrgChangesetRequest,
  OrgChangesetResponseInline,
} from 'trimble-connect-sdk';
import { LayersConfig } from '../config/layersConfig';
import { OrganizerClient } from './organizer.client';

@Injectable({
  providedIn: 'root',
})
export class LayersOrganizerService {
  constructor(
    @Inject(LayersConfig) private layersConfig: LayersConfig,
    private organizerClient: OrganizerClient,
    private httpClient: HttpClient,
    private mepToastService: MepToastService
  ) {}

  //creates a tree using the account claim policy set with customer id in order to allow read/write operations only for users who are part of that customer
  createTree(
    treeToCreate: LayerTreeToCreate | LayerTemplateTreeToCreate
  ): Observable<TC.ServiceResponse<LayerTreeResponse>> {
    this.validateConfiguration();

    const aclPrincipal =
      this.layersConfig.applicationName === 'livecount-next' ? '*' : `account:${treeToCreate.accountPolicyClaim}`;

    const treeRequest: TC.CreateTreeRequest = {
      type: 'MEP Estimation Layers',
      name: treeToCreate.treeName,
      policy: {
        statements: [
          {
            effect: 'Allow',
            principal: aclPrincipal,
            action: '*',
            resource: '*',
          },
        ],
      },
    };
    if ('id' in treeToCreate) {
      treeRequest.id = treeToCreate.id;
    }

    let params: TC.ListTreesOptions = undefined;
    if ('metadata' in treeToCreate) {
      treeRequest.metadata = treeToCreate.metadata;
      params = {
        fields: 'metadata',
      };
    }

    const createTreeResult = this.organizerClient.createTree(treeToCreate.forestId, treeRequest, params) as Promise<
      TC.ServiceResponse<LayerTreeResponse>
    >;
    return from(createTreeResult);
  }

  updateTree(treeToUpdate: LayerTemplateTreeToUpdate): Observable<TC.ServiceResponse<LayerTreeResponse>> {
    this.validateConfiguration();

    const aclPrincipal =
      this.layersConfig.applicationName === 'livecount-next' ? '*' : `account:${treeToUpdate.accountPolicyClaim}`;

    const treeRequest: TC.UpdateTreeRequest = {
      name: treeToUpdate.treeName,
      policy: {
        statements: [
          {
            effect: 'Allow',
            principal: aclPrincipal,
            action: '*',
            resource: '*',
          },
        ],
      },
    };

    let params: TC.ListTreesOptions = undefined;

    if ('metadata' in treeToUpdate) {
      treeRequest.metadata = treeToUpdate.metadata;
      params = {
        fields: 'metadata',
      };
    }

    const updateTreeResult = this.organizerClient.updateTree(
      treeToUpdate.forestId,
      treeToUpdate.treeId,
      treeRequest,
      params
    ) as Promise<TC.ServiceResponse<LayerTreeResponse>>;
    return from(updateTreeResult);
  }

  listNodes(
    forestId: string,
    treeId: string,
    deletedNodes: boolean
  ): Observable<TC.ServiceResponse<TC.ListNodesResponse>> {
    const params: TC.ListNodesOptions = {
      deleted: deletedNodes,
      fields: 'metadata',
      top: 500, // number of returned nodes
    };
    return defer(() => from(this.organizerClient.listNodes(forestId, treeId, params)));
  }

  bulkUpdateNodes(
    layerNodes: LayerNode[],
    forestId: string,
    treeId: string
  ): Observable<TC.ServiceResponse<OrgChangesetResponseInline>> {
    const changeNodeRequestList: ChangeNodeRequest[] = layerNodes.map((node) => {
      const changeNode: ChangeNodeRequest = {
        id: node.id,
        deleted: node.deleted,
        name: node.nodeName,
        metadata: node.metadata,
      };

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

  getTree(forestId: string, treeId: string): Observable<TC.ServiceResponse<LayerTreeResponse>> {
    const getTreeResult = this.organizerClient.getTree(forestId, treeId) as Promise<
      TC.ServiceResponse<LayerTreeResponse>
    >;
    return from(getTreeResult);
  }

  listTrees(forestId: string) {
    const params: TC.ListTreesOptions = {
      fields: 'metadata',
      top: 500, // number of returned trees
    };
    const listTreesResult = this.organizerClient.listTrees(forestId, params) as Promise<
      TC.ServiceResponse<TC.ListTreesResponse>
    >;
    return from(listTreesResult);
  }

  createNode(layerNode: LayerNode): Observable<TC.ServiceResponse<TC.NodeResponse>> {
    const nodeRequest: TC.CreateNodeRequest = {
      id: null,
      name: layerNode.nodeName,
      metadata: layerNode.metadata,
    };
    return from(this.organizerClient.createNode(layerNode.forestId, layerNode.treeId, nodeRequest));
  }

  editNode(layerNode: LayerNode): Observable<TC.ServiceResponse<TC.NodeResponse>> {
    const nodeRequest: TC.UpdateNodeRequest = {
      name: layerNode.nodeName,
      metadata: layerNode.metadata,
    };
    return from(this.organizerClient.updateNode(layerNode.forestId, layerNode.treeId, layerNode.id, nodeRequest));
  }

  //Connect Organizer does not handle the activations and claims refresh when a user first request resources on organizer API and this cause authorization issues
  //A retry mechanism was introduced here which checks if the user already contains a tree with the same id (there is the assumption that each forest should contain only unique trees based on the wbs reference data trees)
  //In case it is a 409 error (the tree already exists), it means the user was not authorized to access it on the first login so the calls to refresh Connect Activations and Claims Cache are done and an error set with 'retry' boolean on true is thrown (which will be handled in effect)
  //If there is another error, that error is thrown
  createTreeWithRetry(
    treeToCreate: LayerTreeToCreate | LayerTemplateTreeToCreate
  ): Observable<TC.ServiceResponse<LayerTreeResponse>> {
    return this.createTree(treeToCreate).pipe(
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

  updateTreeWithRetry(treeToUpdate: LayerTemplateTreeToUpdate): Observable<TC.ServiceResponse<LayerTreeResponse>> {
    return this.updateTree(treeToUpdate).pipe(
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

  restoreTree(forestId: string, treeId: string): Observable<LayerTreeResponse> {
    return this.httpClient.patch<LayerTreeResponse>(
      this.layersConfig.organizerURI + `forests/${forestId}/trees/${treeId}`,
      {
        deleted: false,
      }
    );
  }

  deleteTree(forestId: string, treeId: string): Observable<TC.ServiceResponse<TC.TreeResponse>> {
    return from(this.organizerClient.deleteTree(forestId, treeId));
  }

  deleteNode(forestId: string, treeId: string, nodeId: string): Observable<TC.ServiceResponse<NodeResponse>> {
    return from(this.organizerClient.deleteNode(forestId, treeId, nodeId));
  }

  refreshClaimsCache() {
    return this.httpClient.get<any>(this.layersConfig.organizerURI + 'me?refresh=true&all=true&wait=true');
  }

  refreshConnectActivations() {
    return this.httpClient.get<any>(this.layersConfig.connectEcomURI + 'activations?refresh=true');
  }

  private validateConfiguration() {
    if (!this.organizerClient.config.credentials?.token) {
      const errorMessage = 'requestAuthenticateWithLayersFailed';
      this.mepToastService.error('Something went wrong. Please try again later.');
      throw new Error(errorMessage);
    }
  }
}
