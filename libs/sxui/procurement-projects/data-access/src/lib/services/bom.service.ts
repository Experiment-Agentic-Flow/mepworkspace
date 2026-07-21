import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  AddNewBomModel,
  BomLineResponse,
  BomMetaData,
  BomModel,
  CreateBomDefinitionRequest,
  JobContentsSource,
  UpdateBomLineRequest,
  UploadBomFileResponse,
  BomLineInterface,
  Paginated,
  BatchResponse,
  GetBomLinesRequest,
  BatchDeleteRequest,
} from '@hcworkspace/sxui/procurement-projects/model';
import { JobContentsConfig } from '../config/job-contents.config';
import { Observable } from 'rxjs';
import { PROCUREMENT_MANAGER_BASE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';

@Injectable({
  providedIn: 'root',
})
export class BomService {
  constructor(
    private httpClient: HttpClient,
    @Inject(PROCUREMENT_MANAGER_BASE_URI) private procurementManagerBaseUri: string,
    private jobContentsConfig: JobContentsConfig
  ) {}

  getBom(bomId: string) {
    return this.httpClient.get<BomModel>(`${this.procurementManagerBaseUri}/v2/boms/${bomId}`);
  }

  addNewBom(bom: AddNewBomModel) {
    return this.httpClient.post<{ bomId: string }>(`${this.procurementManagerBaseUri}/v2/boms`, bom);
  }

  createBomDefinition(bomDefinition: CreateBomDefinitionRequest) {
    return this.httpClient.post<string>(`${this.procurementManagerBaseUri}/v2/bomdefinitions`, bomDefinition);
  }

  getBoms(projectId: string, pageNumber: number, pageSize: number): Observable<Paginated<BomModel>> {
    const paramsObj: any = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };

    if (projectId) {
      paramsObj.ProjectId = projectId;
    }

    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.procurementManagerBaseUri}/v2/boms?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<BomModel>>(url);
  }

  getBomFileUploadUri(applicationName: string, source: JobContentsSource): Observable<UploadBomFileResponse> {
    const uri =
      source === JobContentsSource.Estimation
        ? this.jobContentsConfig.jobContentURI
        : this.jobContentsConfig.modelItemURI;
    var request = this.httpClient.get<UploadBomFileResponse>(
      `${uri.trim()}/UploadRequest?application-name=${applicationName}`
    );
    return request;
  }

  uploadBomFile(url: string, metadata: BomMetaData, file: File) {
    var contentType = '';
    var fileName = file.name.toLowerCase();

    switch (true) {
      case fileName.includes('.csv'): {
        contentType = 'text/csv';
        break;
      }
      case fileName.includes('.xlsx'): {
        contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        break;
      }
      case file.name.includes('.xls'): {
        contentType = 'application/vnd.ms-excel';
        break;
      }
      case file.name.includes('.txt'): {
        contentType = 'text/plain';
        break;
      }
      default: {
        contentType = 'application/json';
      }
    }

    return this.httpClient.put(url, file, {
      headers: {
        'x-ms-blob-type': 'BlockBlob',
        'x-ms-meta-filedata': JSON.stringify(metadata),
        'content-type': contentType,
        // Azure blob upload needs Authorization header removed
        noAuthorization: 'true',
      },
    });
  }

  getBomLinesByBomId(bomId: string, pageNumber: number, pageSize: number): Observable<Paginated<BomLineResponse>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.procurementManagerBaseUri}/v2/bomLines/${bomId}?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<BomLineResponse>>(url);
  }

  getBomLinesByBomLineIds(request: GetBomLinesRequest): Observable<BatchResponse<BomLineResponse>> {
    const url = `${this.procurementManagerBaseUri}/v2/bomLines`;

    return this.httpClient.post<BatchResponse<BomLineResponse>>(url, request);
  }

  updateBomLine(bomLineId: string, operations: UpdateBomLineRequest[]) {
    return this.httpClient.patch(`${this.procurementManagerBaseUri}/v2/bomLines/${bomLineId}`, operations, {
      observe: 'response',
    });
  }

  addNewBomLines(value: BomLineInterface[], id: string) {
    return this.httpClient.post(`${this.procurementManagerBaseUri}/v2/bomLines/${id}`, value, {
      observe: 'response',
    });
  }

  deleteBomLine(bomLineId: string) {
    return this.httpClient.delete(`${this.procurementManagerBaseUri}/v2/bomLines/${bomLineId}`, {
      observe: 'response',
    });
  }

  deleteBom(bomId: string) {
    return this.httpClient.delete(`${this.procurementManagerBaseUri}/v2/boms/${bomId}`, {
      observe: 'response',
    });
  }

  batchDeleteBomLines(value: BatchDeleteRequest) {
    return this.httpClient.post(`${this.procurementManagerBaseUri}/v2/bomLines:batchDelete`, value, {
      observe: 'response',
    });
  }
}
