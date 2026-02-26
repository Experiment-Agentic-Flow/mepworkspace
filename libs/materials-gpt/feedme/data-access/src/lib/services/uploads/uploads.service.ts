import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { CatalogSupplier, Paginated, UploadFile } from '@hcworkspace/materials-gpt/feedme/model';
import { CONTENT_BASE_URI } from '@hcworkspace/materials-gpt/shared/tokens';

@Injectable({
  providedIn: 'root',
})
export class UploadsService {
  constructor(
    private httpClient: HttpClient,
    @Inject(CONTENT_BASE_URI) private baseUri: string
  ) {}

  uploadFiles(formData: FormData): Observable<FormData> {
    return this.httpClient.post<FormData>(`${this.baseUri}/fileUploads`, formData);
  }

  getFileUploads(
    pageSize: number,
    pageNumber: number,
    sortBy: string,
    sortDirection: string,
    searchText?: string,
    documentTypes?: string
  ): Observable<HttpResponse<Paginated<UploadFile>>> {
    const url = `${this.baseUri}/fileUploads?pageSize=${pageSize}&pageNumber=${pageNumber}&sortBy=${sortBy}&sortDirection=${sortDirection}${searchText ? `&searchText=${searchText}` : ''}${documentTypes ? `&${documentTypes}` : ''}`;
    return this.httpClient.get<Paginated<UploadFile>>(url, {
      observe: 'response',
    });
  }

  deleteFile(fileUploadId: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.baseUri}/fileUploads/${fileUploadId}`);
  }

  getCatalogSuppliers(pageSize: number, pageNumber: number): Observable<Paginated<CatalogSupplier>> {
    const url = `${this.baseUri}/catalogSuppliers?pageSize=${pageSize}&pageNumber=${pageNumber}`;
    return this.httpClient.get<Paginated<CatalogSupplier>>(url);
  }

  getFileStream(fileUploadId: number): Observable<ArrayBuffer> {
    return this.httpClient.get(`${this.baseUri}/fileUploads/${fileUploadId}/content`, {
      responseType: 'arraybuffer',
    });
  }
}
