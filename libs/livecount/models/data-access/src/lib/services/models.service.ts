import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AddModelDetails, AdditionalPsets, Model3D, PresentationLayersPsetProperties, ProductPsetProperties, PropertyInfo, QuantityField, ReferenceObjectPsetProperties, Update3DModelRequest, add3DModelTakeoffItemsInput } from '@hcworkspace/livecount/models/model';
import { HttpClient } from '@angular/common/http';
import { Models3DConfig } from '../config/models.config';
import { switchMap } from 'rxjs/operators';
import { MODEL3D_QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import { TRIMBLE_MODEL_API_URI } from '@hcworkspace/shared/platform/tokens';
import { MappingQuantities } from 'libs/livecount/models/feature/src/lib/assets/default-data/mapping-quantities';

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
    return this.httpClient.get<Model3D[]>(
      `${this.model3DQuantityTakeoffBaseURI}/Connect3DModel/3DModels/${estimateId}`
    );
  }

  deleteModel(model3D: Model3D): Observable<boolean> {
    return this.httpClient.delete<boolean>(
      `${this.model3DQuantityTakeoffBaseURI}/Connect3DModel/${model3D.id}/${model3D.estimateId}`
    );
  }

  addModelAndTakeoffItems(model3D: AddModelDetails): Observable<boolean> {
    return this.httpClient.post<boolean>(
      `${this.model3DQuantityTakeoffBaseURI}/Connect3DModel`,
      this.add3DModelTakeoffItemsInput(model3D)
    );
  }

  updateModel(updateModelRequest: Update3DModelRequest): Observable<boolean> {
    return this.httpClient.patch<boolean>(
      `${this.model3DQuantityTakeoffBaseURI}/Connect3DModel/3DModel`,
      updateModelRequest
    );
  }

  loadModelProperties(connectFileId: string): Observable<any> {
    return this.httpClient.get<any>(`${this.trimbleModelsBaseURI}/models/${connectFileId}/psetdefs?top=30000&offset=0`);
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
      id: model3D.id,
      status: model3D.status,
      connectFileId: model3D.connectFileId,
      referenceId: model3D.connectFileId,
      modelVersionId: model3D.versionId,
      estimateId: model3D.estimateId,
      name: model3D.name,
      groupProperties: model3D.groupProperties,
      itemTypes: model3D.itemTypes,
      modelProperties: model3D.modelProperties,
      quantityMappings: model3D.quantityMappings,
      thumbnailPath: model3D.thumbnailPath,
      createdDate: model3D.createdDate,
      isMetricJob: model3D.isMetricJob,
    };
    return model3DInput;
  }
}

export function getPropertiesForAdditionalPSet(setName: AdditionalPsets): PropertyInfo[] {
  const propertyType =
    setName === AdditionalPsets.ReferenceObject
      ? ReferenceObjectPsetProperties
      : setName === AdditionalPsets.Product
        ? ProductPsetProperties
        : PresentationLayersPsetProperties;

  return Object.values(propertyType)
    .map((name) => ({ id: `${name},${setName}`, name, setName, type: 'string'}));
}

export function getQuantityFields(): QuantityField[] {
  return Object.keys(MappingQuantities).map((key) => {
    return { id: key, name: MappingQuantities[key] };
  });
}
