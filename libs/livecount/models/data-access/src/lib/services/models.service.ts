import { Inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import {
  AddModelDetails,
  AdditionalPsets,
  Model3D,
  PresentationLayersPsetProperties,
  ProductPsetProperties,
  PropertyInfo,
  PropertyType,
  ReferenceObjectPsetProperties,
  Update3DModelRequest,
  UpdateModelActiveVersionFieldRequest,
  Update3DModelRequestCollection,
} from '@hcworkspace/livecount/models/model';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Models3DConfig } from '../config/models.config';
import { switchMap } from 'rxjs/operators';
import { MODEL3D_QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import { ModelsOrchestratorApi } from '@hcworkspace/livecount/models/api';

@Injectable({
  providedIn: 'root',
})
export class ModelsService {
  constructor(
    @Inject(Models3DConfig) private models3DConfig: Models3DConfig,
    private httpClient: HttpClient,
    @Inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI) private model3DQuantityTakeoffBaseURI: string,
    private modelsOrchestratorApi: ModelsOrchestratorApi
  ) {}

  loadModels(estimateId: string, includeFileDownloadURL: boolean): Observable<Model3D[]> {
    const params = new HttpParams().set('includeFileDownloadURL', String(includeFileDownloadURL));
    return this.httpClient.get<Model3D[]>(
      `${this.model3DQuantityTakeoffBaseURI}/Connect3DModel/3DModels/${estimateId}`,
      { params }
    );
  }

  deleteModels(jobId: string, groupId: string, modelIds: string[]): Observable<void> {
    let params = new HttpParams();
    params = params.append('groupId', groupId);
    params = params.append('jobId', jobId);
    modelIds.forEach((id) => {
      params = params.append('modelIds', id);
    });

    return this.httpClient.delete<void>(`${this.model3DQuantityTakeoffBaseURI}/Connect3DModel`, { params });
  }

  addModel(model3D: AddModelDetails): Observable<Model3D> {
    const request = {
      id: model3D.id,
      status: model3D.status,
      connectFileId: model3D.connectFileId,
      versionId: model3D.versionId,
      estimateId: model3D.estimateId,
      name: model3D.name,
      groupProperties: model3D.groupingDefinition,
      selectedItemTypes: model3D.selectedItemTypes,
      activeProperties: model3D.activeProperties,
      thumbnailPath: model3D.thumbnailPath,
      createdDate: model3D.createdDate,
      notificationGroupId: this.modelsOrchestratorApi.notificationGroupIdSignal(),
      transactionId: this.modelsOrchestratorApi.transactionIdSignal(),
    };

    return this.httpClient.post<Model3D>(`${this.model3DQuantityTakeoffBaseURI}/Connect3DModel`, request);
  }

  /**
   * Updates the active version for a single model.
   * Used when switching model versions in the UI.
   */
  updateModelActiveVersion(updateModelActiveVersionRequest: UpdateModelActiveVersionFieldRequest): Observable<boolean> {
    const updateRequest = {
      fieldName: updateModelActiveVersionRequest.fieldName,
      updatedValue: updateModelActiveVersionRequest.updatedValue,
      versionNumber: updateModelActiveVersionRequest.versionNumber
    };

    return this.httpClient.patch<boolean>(
      `${this.model3DQuantityTakeoffBaseURI}/Connect3DModel/3DModel/ActiveVersion/${updateModelActiveVersionRequest.modelId}`,
      updateRequest
    );
  }

  /**
   * Bulk update for multiple model fields (typically activeProperties).
   * Used by manage properties dialog when activating/deactivating columns.
   */
  updateModels(updateModelsRequest: Update3DModelRequest[]): Observable<boolean> {
    const updateModelsRequestCollection: Update3DModelRequestCollection = {
      updates: updateModelsRequest,
    };
    return this.httpClient.patch<boolean>(
      `${this.model3DQuantityTakeoffBaseURI}/Connect3DModel/3DModel`,
      updateModelsRequestCollection
    );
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
}

export function getPropertiesForAdditionalPSet(setName: AdditionalPsets): PropertyInfo[] {
  const propertyType =
    setName === AdditionalPsets.ReferenceObject
      ? ReferenceObjectPsetProperties
      : setName === AdditionalPsets.Product
        ? ProductPsetProperties
        : PresentationLayersPsetProperties;

  return Object.values(propertyType).map((name) => ({
    id: `${name},${setName}`,
    name,
    setName,
    type: PropertyType.StringValue,
  }));
}
