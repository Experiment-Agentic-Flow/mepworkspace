import { Inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AddModelDetails, AdditionalPsets, Model3D, ModelMetadata, PresentationLayersPsetProperties, ProductPsetProperties, PropertyInfo, PropertyType, ReferenceObjectPsetProperties, Update3DModelRequest, add3DModelTakeoffItemsInput } from '@hcworkspace/livecount/models/model';
import { HttpClient } from '@angular/common/http';
import { Models3DConfig } from '../config/models.config';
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
    return this.httpClient.get<Model3D[]>(
      `${this.model3DQuantityTakeoffBaseURI}/Connect3DModel/3DModels/${estimateId}`
    );
  }

  getAllModelMetadataForAnEstimate(estimateId: string): Observable<ModelMetadata[]> {
    // return this.httpClient.get<ModelMetadata[]>(
    //   `${this.model3DQuantityTakeoffBaseURI}/connect3DModel/Metadata/${estimateId}`
    // );
    // Return mock data instead of making the HTTP request
    console.log(`Returning mock model metadata for estimate: ${estimateId}`);
    
    const mockModelMetadata: ModelMetadata[] = [
      {
        modelId: 'model-001',
        connectFileId: 'connect-file-001',
        activeProperties: [{
          propertyName: 'Product Name',
          pSetName: 'Product',
          propertyType: PropertyType.StringValue
        }],
        groupingDefinition: ['Product Name,Product'],
        dataOceanUrl: "https://us-aws-ro.stage.fileservice.trimblecloud.com/fs_s/7fc03559-91b4-49fa-a31b-2543c470ce53.28273be9-f2f6-409a-a072-e9a2d1c34239?response-content-disposition=attachment%3B+filename%3D%22m2R-kytHn5E.json%22%3B+filename%2A%3Dutf-8%27%27m2R-kytHn5E.json&response-content-type=text%2Fplain&Policy=eyJTdGF0ZW1lbnQiOlt7IlJlc291cmNlIjoiaHR0cHM6Ly91cy1hd3Mtcm8uc3RhZ2UuZmlsZXNlcnZpY2UudHJpbWJsZWNsb3VkLmNvbS9mc19zLzdmYzAzNTU5LTkxYjQtNDlmYS1hMzFiLTI1NDNjNDcwY2U1My4yODI3M2JlOS1mMmY2LTQwOWEtYTA3Mi1lOWEyZDFjMzQyMzk~cmVzcG9uc2UtY29udGVudC1kaXNwb3NpdGlvbj1hdHRhY2htZW50JTNCK2ZpbGVuYW1lJTNEJTIybTJSLWt5dEhuNUUuanNvbiUyMiUzQitmaWxlbmFtZSUyQSUzRHV0Zi04JTI3JTI3bTJSLWt5dEhuNUUuanNvbiZyZXNwb25zZS1jb250ZW50LXR5cGU9dGV4dCUyRnBsYWluIiwiQ29uZGl0aW9uIjp7IkRhdGVMZXNzVGhhbiI6eyJBV1M6RXBvY2hUaW1lIjoxNzQ4MjQ2OTYyfX19XX0_&Signature=Sm3zLJq2LhLO6Aq8KwsAAApRBN4FkrZKzWVu2NCe84UG4L~kOECQWoddQocpXiUYlma3Bnvs2jJwYUYSJgPBJiJeWEreYNH8JuqWBKMHzWyQlm3JSToMRsmjKN7YPsDqLxgSoYohKVt-K8maLzs1oIpFUJ3HMWnziRqbpZ2U-5ECBBBrqAkcfIHNh1i8UFRAsO6Qb5~ZBjoddtpqSZ12K97eg1lrE0RYJQAk2ZHSsdK8Klpgz5u2DDcahnHTRHBloDqUsJmuoW5s8ONa36u-mTBRENI1SNjr6A~vwP3M1SS1tdzJOivNGNsxryIwWB398p-wddO6qSUNUGVyC5hZug__&Key-Pair-Id=APKAJJH2YHAR4EAJ5QPQ"
      }
    ];
    
    return of(mockModelMetadata);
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
    .map((name) => ({ id: `${name},${setName}`, name, setName, type: PropertyType.StringValue }));
}
