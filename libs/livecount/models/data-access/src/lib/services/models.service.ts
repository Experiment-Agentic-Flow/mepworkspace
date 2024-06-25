import { Inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import {
  AddModelDetails,
  ColumnOptions,
  Model3D,
  add3DModelTakeoffItemsInput,
} from '@hcworkspace/livecount/models/model';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Models3DConfig } from '../config/models.config';
import {
  LibraryResponse,
  DefinitionResponse,
  PSetResponse,
  CreateLibraryRequest,
  CreateDefinitionRequest,
  ListPSetsResponse,
  PSetRequest,
} from 'trimble-connect-sdk';
import * as TC from 'trimble-connect-sdk';
import { switchMap } from 'rxjs/operators';
import { MODEL3D_QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import { TRIMBLE_MODEL_API_URI } from '@hcworkspace/shared/platform/tokens';

@Injectable({
  providedIn: 'root',
})
export class ModelsService {
  constructor(
    @Inject(Models3DConfig) private models3DConfig: Models3DConfig,
    private httpClient: HttpClient,
    @Inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI) private model3DQuantityTakeoffBaseURI: string,
    @Inject(TRIMBLE_MODEL_API_URI) private trimbleModelsBaseURI: string
  ) {}

  loadModels(estimateId: string): Observable<Model3D[]> {
    let params = new HttpParams();
    params = params.append('estimateId', estimateId);
    return this.httpClient.get<Model3D[]>(`${this.model3DQuantityTakeoffBaseURI}/Connect3DModel/`, { params });
  }

  createLibrary(projectId: string, customerId: string): Observable<TC.ServiceResponse<LibraryResponse>> {
    return this.httpClient.post<TC.ServiceResponse<LibraryResponse>>(
      `${this.models3DConfig.psetsURI}libs/`,
      this.psetLibrary(projectId, customerId)
    );
  }

  createDefinition(projectId: string, estimateId: string): Observable<TC.ServiceResponse<DefinitionResponse>> {
    return this.httpClient.post<TC.ServiceResponse<DefinitionResponse>>(
      `${this.models3DConfig.psetsURI}libs/${projectId}/defs`,
      this.psetDefinition(projectId, estimateId)
    );
  }

  addOrUpdateModel(model3D: AddModelDetails | Model3D): Observable<TC.ServiceResponse<PSetResponse>> {
    return this.httpClient.patch<TC.ServiceResponse<PSetResponse>>(
      `${this.models3DConfig.psetsURI}psets/${model3D.id}/${model3D.projectId}/${model3D.estimateId}`,
      this.psetToCreate(model3D)
    );
  }

  deleteModel(model3D: Model3D): Observable<TC.ServiceResponse<PSetResponse>> {
    return this.httpClient.delete<TC.ServiceResponse<PSetResponse>>(
      `${this.models3DConfig.psetsURI}psets/${model3D.id}/${model3D.projectId}/${model3D.estimateId}`
    );
  }

  add3DModelTakeoffItems(model3D: AddModelDetails): Observable<boolean> {
    return this.httpClient.post<boolean>(
      `${this.model3DQuantityTakeoffBaseURI}/Connect3DModel`,
      this.add3DModelTakeoffItemsInput(model3D)
    );
  }

  loadColumnOptions(estimateId: string): Observable<ColumnOptions> {
    return this.httpClient.get<ColumnOptions>(`${this.model3DQuantityTakeoffBaseURI}/Connect3DModel/${estimateId}`);
  }

  loadModelProperties(connectFileId: string): Observable<any> {
    return this.httpClient.get<any>(`${this.trimbleModelsBaseURI}/models/${connectFileId}/psetdefs?top=30000&offset=0`);
  }

  private psetLibrary(id: string, accountId: string): CreateLibraryRequest {
    let payload: CreateLibraryRequest = {
      id: id,
      name: `3DModels_Library_${id}`,
      description: `3D Models Library ${id}`,
      policy: {
        id: '3DModels_Library',
        version: '2020-04-06',
        statements: [
          {
            id: 'admin',
            effect: 'Allow',
            resource: '*',
            action: '*',
            principal: {
              any: [`account:${accountId}`],
            },
          },
        ],
      },
    };

    return payload;
  }

  private psetDefinition(libraryId: string, id: string): CreateDefinitionRequest {
    let payload: CreateDefinitionRequest = {
      id: id,
      name: `3DModel_Definition ${id}`,
      description: `3D Models Definition ${id}`,
      schema: {
        open: false,
        props: {
          id: {
            type: 'string',
          },
          name: {
            type: 'string',
          },
          thumbnailPath: {
            type: 'string',
          },
          status: {
            type: 'string',
          },
          createdDate: {
            type: 'string',
          },
          estimateId: {
            type: 'string',
          },
          projectId: {
            type: 'string',
          },
          customerId: {
            type: 'string',
          },
          connectFileId: {
            type: 'string',
          },
        },
      },
    };
    return payload;
  }

  private psetToCreate(model3D: AddModelDetails | Model3D): PSetRequest {
    let modelToAdd: PSetRequest = {};
    modelToAdd.props = {
      id: model3D.id,
      name: model3D.name,
      thumbnailPath: model3D.thumbnailPath,
      status: model3D.status,
      createdDate: model3D.createdDate,
      estimateId: model3D.estimateId,
      projectId: model3D.projectId,
      customerId: model3D.customerId,
      connectFileId: model3D.connectFileId,
    };
    return modelToAdd;
  }

  loadConnectFileThumbnail(fileId: string): Promise<Blob> {
    return this.httpClient
      .get<{ id: string; versionId: string; thumbnailUrl: string[] }>(
        `${this.models3DConfig.connectURI}/files/${fileId}?tokenThumburl=true`
      )
      .pipe(
        switchMap((file) => {
          return fetch(file.thumbnailUrl[0]).then((response) => response.blob());
        })
      )
      .toPromise();
  }

  private add3DModelTakeoffItemsInput(model3D: AddModelDetails): add3DModelTakeoffItemsInput {
    let model3DInput: add3DModelTakeoffItemsInput = {
      instanceId: model3D.id,
      referenceId: model3D.connectFileId,
      modelVersionId: model3D.versionId,
      estimateId: model3D.estimateId,
      name: model3D.name,
      groupProperties: model3D.groupProperties,
      itemTypes: model3D.itemTypes,
      modelProperties: model3D.modelProperties,
      thumbnailPath: model3D.thumbnailPath,
      createdDate: model3D.createdDate,
      id: model3D.id,
      status: model3D.status,
    };
    return model3DInput;
  }
}
