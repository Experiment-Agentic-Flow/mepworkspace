import { computed, Inject, Injectable, Signal } from '@angular/core';
import { firstValueFrom, Observable, of } from 'rxjs';
import {
  AddModelDetails,
  AddModelVersionDetails,
  AdditionalPsets,
  ConnectFileVersion,
  FileProcessingStatus,
  Model3D,
  ModelVersionConfig,
  PresentationLayersPsetProperties,
  ProductPsetProperties,
  PropertyInfo,
  PropertyType,
  ReferenceObjectPsetProperties,
  Update3DModelRequest,
  UpdateModelVersionFieldRequest,
  Update3DModelRequestCollection,
  ValidFileProcessingFormats,
} from '@hcworkspace/livecount/models/model';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ProjectsConfig } from '@hcworkspace/shared/platform/projects/data-access';
import { map, switchMap } from 'rxjs/operators';
import { MODEL3D_QUANTITY_TAKEOFF_BASE_URI, MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Injectable({
  providedIn: 'root',
})
export class ModelsService {
  private readonly addModelsGroupId: Signal<string>;
  private readonly deleteModelsGroupId: Signal<string>;

  constructor(
    @Inject(ProjectsConfig) private projectsConfig: ProjectsConfig,
    private httpClient: HttpClient,
    @Inject(MODEL3D_QUANTITY_TAKEOFF_BASE_URI) private model3DQuantityTakeoffBaseURI: string,
    @Inject(MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI) private modelSagaHubURI,
    private authenticateApi: AuthenticateApi,
    private customerApi: CustomerApi,
    private estimatesApi: EstimatesApi
  ) {
    this.addModelsGroupId = computed(
      () =>
        `${this.customerApi.selectedCustomerId()}_${this.authenticateApi.userId()}_${this.estimatesApi.selectedEstimateId()}_ADD_MODEL`
    );
    this.deleteModelsGroupId = computed(
      () =>
        `${this.customerApi.selectedCustomerId()}_${this.authenticateApi.userId()}_${this.estimatesApi.selectedEstimateId()}_DELETE_MODELS`
    );
  }

  getAddModelsHub() {
    return {
      url: `${this.modelSagaHubURI.url}?groupId=${this.addModelsGroupId()}`,
      hubName: this.modelSagaHubURI.hubName,
    };
  }

  getDeleteModelsHub() {
    return {
      url: `${this.model3DQuantityTakeoffBaseURI}/deletemodelshub?groupId=${this.deleteModelsGroupId()}`,
      hubName: 'DeleteModelsHub',
    };
  }

  loadModels(estimateId: string, includeFileDownloadURL: boolean): Observable<Model3D[]> {
    const params = new HttpParams().set('includeFileDownloadURL', String(includeFileDownloadURL));
    return this.httpClient.get<Model3D[]>(
      `${this.model3DQuantityTakeoffBaseURI}/Connect3DModel/3DModels/${estimateId}`,
      { params }
    );
  }

  deleteModels(jobId: string, modelIds: string[]): Observable<void> {
    let params = new HttpParams();
    params = params.append('groupId', this.deleteModelsGroupId());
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
      notificationGroupId: this.addModelsGroupId()
    };

    return this.httpClient.post<Model3D>(`${this.model3DQuantityTakeoffBaseURI}/Connect3DModel`, request);
  }

  addModelVersion(details: AddModelVersionDetails): Observable<Model3D> {
    const request = {
      connectFileId: details.connectFileId,
      versionId: details.versionId,
      name: details.name,
      thumbnailPath: details.thumbnailPath,
      notificationGroupId: this.addModelsGroupId()
    };

    return this.httpClient.post<Model3D>(
      `${this.model3DQuantityTakeoffBaseURI}/Connect3DModel/${details.modelId}/version`,
      request
    );
  }

  /**
   * Updates the active version for a single model.
   * Used when switching model versions in the UI.
   */
  updateModelVersionField(updateModelVersionRequest: UpdateModelVersionFieldRequest): Observable<ModelVersionConfig> {
    const updateRequest = {
      fieldName: updateModelVersionRequest.fieldName,
      updatedValue: updateModelVersionRequest.updatedValue,
      versionNumber: updateModelVersionRequest.versionNumber,
    };

    return this.httpClient.patch<ModelVersionConfig>(
      `${this.model3DQuantityTakeoffBaseURI}/Connect3DModel/${updateModelVersionRequest.modelId}/version`,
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

  loadConnectFileThumbnail(fileId: string, versionId: string): Promise<Blob> {
    return firstValueFrom(
      this.httpClient
        .get<{ thumbnailUrl: string[] }>(`${this.projectsConfig.connectURI}/files/${fileId}?versionId=${versionId}`)
        .pipe(
          switchMap((file) => {
            return fetch(file.thumbnailUrl[0]).then((response) => response.blob());
          })
        )
    );
  }

  getFileProcessingStatus(
    fileId: string,
    versionId: string,
    format: ValidFileProcessingFormats
  ): Observable<FileProcessingStatus> {
    return this.httpClient
      .get<{
        status: number;
      }>(`${this.projectsConfig.connectURI}/files/${fileId}/status?versionId=${versionId}&format=${format}`)
      .pipe(map((res) => ({ fileId, status: res.status })));
  }

  getFileVersions(fileId: string): Observable<ConnectFileVersion[]> {
    return this.httpClient.get<ConnectFileVersion[]>(`${this.projectsConfig.connectURI}/files/${fileId}/versions`);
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
