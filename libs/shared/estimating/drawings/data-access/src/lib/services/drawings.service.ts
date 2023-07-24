import { HttpClient, HttpEvent, HttpHeaders, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { NOT_SET_SCALE_ID, Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  Drawing,
  DrawingOverlay,
  Legend,
  StatusType,
  TransformMatrix,
  UploadRequest,
  UploadRequestResponse,
} from '@hcworkspace/shared/estimating/drawings/model';
import { FileUploadResponse, PARENT_TYPE, STATUS } from '@hcworkspace/shared/platform/projects/model';
import { forkJoin, Observable } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { DrawingsDataAccessConfig } from '../config/drawings-data-access.config';

export interface UploadDocument {
  documentId: string;
  estimateId: string;
  scaleId: string;
  connectFileId: string;
}

@Injectable({
  providedIn: 'root',
})
export class DrawingsService {
  constructor(private drawingsConfig: DrawingsDataAccessConfig, private httpClient: HttpClient) {}

  getDrawingsForEstimate(estimateId: string): Observable<Drawing[]> {
    return this.httpClient.get<Drawing[]>(`${this.drawingsConfig.drawingsURI}/drawing/list/${estimateId}`);
  }

  saveDocumentToConvert(documentId: string, estimateId: string, connectFileId: string) {
    return this.httpClient.put<UploadDocument>(`${this.drawingsConfig.drawingsURI}/document`, {
      documentId,
      estimateId,
      scaleId: NOT_SET_SCALE_ID,
      connectFileId,
    } as UploadDocument);
  }

  deleteDrawing(drawingId: string) {
    return this.httpClient.delete(`${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`);
  }

  deleteDrawings(drawingIds: string[]) {
    const httpOptions = {
      headers: new HttpHeaders(),
      body: drawingIds,
    };
    return this.httpClient.delete(this.drawingsConfig.drawingsURI + '/drawing', httpOptions);
  }

  /**
   * Updates the customer id for drawings of an estimate (by the given id) with the customer id from claims.
   */
  updateCustomerForDrawingsOfEstimate(estimateId: string) {
    return this.httpClient.post<{ drawingsUpdatedCount: number }>(
      `${this.drawingsConfig.drawingsURI}/drawing/updateCustomer/${estimateId}`,
      {}
    );
  }

  updateDrawingName(drawingId: string, newName: string) {
    return this.httpClient.patch(`${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`, [
      { op: 'replace', path: '/name', value: newName },
    ]);
  }

  swapDrawings(
    originalDrawingId: string,
    revisedDrawingId: string,
    originalDrawingNewName: string,
    revisedDrawingMatrix: TransformMatrix
  ) {
    return this.httpClient.patch(`${this.drawingsConfig.drawingsURI}/drawing/drawingcompare/${revisedDrawingId}`, [
      { op: 'replace', path: '/name', value: originalDrawingNewName },
      { op: 'replace', path: '/id', value: originalDrawingId },
      { op: 'replace', path: '/transformMatrix', value: revisedDrawingMatrix },
    ]);
  }

  getDrawingsWithAnnotations(estimateId: string) {
    return this.httpClient.get(this.drawingsConfig.annotationsURI + '/annotations/drawinghasannotations/' + estimateId);
  }

  updateDrawingOrder(drawingId: string, newOrder: number) {
    return this.httpClient.patch(`${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`, [
      { op: 'replace', path: '/order', value: newOrder },
    ]);
  }

  updateDrawingScale(drawingId: string, newScaleId: any) {
    return this.httpClient.patch(`${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`, [
      { op: 'replace', path: '/scaleId', value: newScaleId },
    ]);
  }

  updateDrawingStatus(drawingId: string, status: StatusType) {
    return this.httpClient.patch(`${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`, [
      { op: 'replace', path: '/status', value: status },
    ]);
  }

  updateDrawingFullScale(drawingId: string, newScale: Scale) {
    return this.httpClient.patch(`${this.drawingsConfig.drawingsURI}/drawing/scale/${drawingId}`, [
      { op: 'replace', path: '/scale', value: newScale },
      { op: 'replace', path: '/scaleId', value: newScale.id },
    ]);
  }

  updateMultipleDrawingsFullScale(drawingIds: string[], scale: Scale) {
    return this.httpClient.post(`${this.drawingsConfig.drawingsURI}/drawing/scale`, { scale, drawingIds });
  }

  updateDrawingRotation(drawingId: string, rotation: any) {
    return this.httpClient.patch(`${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`, [
      { op: 'replace', path: '/rotation', value: rotation },
    ]);
  }

  saveLegend(drawingId: string, legend: Legend) {
    return this.httpClient.patch(`${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`, [
      { op: 'replace', path: '/legend', value: legend },
    ]);
  }

  requestUploadDrawings(request: UploadRequest) {
    const body = [];
    for (let index = 0; index < request.files.length; index++) {
      const filename = request.files[index].name;
      body.push(filename);
    }
    return this.httpClient.post<UploadRequestResponse[]>(
      `${this.drawingsConfig.drawingsConvertServerlessURI}/UploadRequest/?estimate-id=${request.estimateId}&convert-to=${request.convertTo}`,
      body
    );
  }

  uploadDrawings(response: UploadRequestResponse[], files: File[]) {
    const requests = new Array<Observable<HttpEvent<any>>>();

    for (const prop in response) {
      if (Object.prototype.hasOwnProperty.call(response, prop)) {
        const secureUrl = response[prop].sharedUploadUrl;
        const headers = new HttpHeaders({
          skipIntercept: 'true',
          'x-ms-blob-type': 'BlockBlob',
          'x-ms-meta-drawingdata': JSON.stringify(response[prop].metadata),
        });

        const req = new HttpRequest('PUT', secureUrl, files[prop], {
          headers: headers,
        });

        const executeReq = this.httpClient.request<File>(req);
        requests.push(executeReq);
      }
    }

    return forkJoin(requests);
  }

  queryUploadedDrawing(conversionId: string, estimateId: string) {
    return this.httpClient.get(
      `${this.drawingsConfig.drawingsConvertServerlessURI}/GetConversionRecords/?estimate-id=${estimateId}&conversion-id=${conversionId}`
    );
  }

  drawingNameExists(estimateId: string, drawingName: string) {
    const encodedDrawingName = encodeURIComponent(drawingName);
    return this.httpClient.get<boolean>(
      `${this.drawingsConfig.drawingsURI}/drawing/records/exists` +
        `?estimateId=${estimateId}` +
        `&name=${encodedDrawingName}`
    );
  }

  restoreDrawing(drawingId: string) {
    return this.httpClient.post<boolean>(`${this.drawingsConfig.drawingsURI}/drawing/restore/${drawingId}`, {});
  }

  saveDrawingOverlay(overlay: DrawingOverlay) {
    return this.httpClient.post<DrawingOverlay>(`${this.drawingsConfig.drawingsURI}/overlay`, overlay);
  }

  replaceDrawingOverlay(overlay: DrawingOverlay) {
    return this.httpClient.post<DrawingOverlay>(`${this.drawingsConfig.drawingsURI}/overlay/replace`, overlay);
  }

  updateDrawingOverlay(overlay: DrawingOverlay) {
    return this.httpClient.post<DrawingOverlay>(`${this.drawingsConfig.drawingsURI}/overlay/update`, overlay);
  }

  swapDrawingOverlay(overlay: DrawingOverlay) {
    return this.httpClient.patch<DrawingOverlay[]>(`${this.drawingsConfig.drawingsURI}/overlay/swap`, {
      initialDrawingId: overlay.initialDrawingId,
      revisedDrawingId: overlay.revisedDrawingId,
      estimateId: overlay.estimateId,
    });
  }

  getDrawingOverlays(estimateId: string) {
    return this.httpClient.get<DrawingOverlay[]>(`${this.drawingsConfig.drawingsURI}/overlay/${estimateId}`);
  }

  deleteDrawingOverlay(drawingOverlayId: string) {
    return this.httpClient.delete(`${this.drawingsConfig.drawingsURI}/overlay/${drawingOverlayId}`);
  }

  deleteAllAssociatedOverlaysForDrawing(drawingId: string) {
    return this.httpClient.delete(`${this.drawingsConfig.drawingsURI}/overlay/drawing/${drawingId}`);
  }

  downloadConnectFile(fileId: string): Promise<Blob> {
    return this.httpClient
      .get<{ id: string; versionId: string; url: string }>(
        `${this.drawingsConfig.connectURI}/files/fs/${fileId}/downloadurl`
      )
      .pipe(
        switchMap((file) => {
          return fetch(file.url).then((response) => response.blob());
        })
      )
      .toPromise();
  }

  async uploadFileToConnect(file: File, parentId: string) {
    const response = await this.httpClient
      .post<FileUploadResponse>(
        `${this.drawingsConfig.connectURI}/files/fs/upload?parentId=${parentId}&parentType=${PARENT_TYPE.folder}`,
        {
          name: file.name,
        }
      )
      .toPromise();

    if (response.status !== STATUS.uploadable || response.contents.length < 1) {
      throw 'Failed to upload file to Connect';
    }

    const formData = new FormData();
    formData.append('file', file);
    await this.httpClient
      .put<null>(response.contents[0].url, formData, {
        headers: { skipIntercept: 'true' },
      })
      .toPromise();

    return response.uploadId;
  }

  getConnectFileId(fileUploadId: string) {
    return this.httpClient
      .get<{ fileId: string }>(`${this.drawingsConfig.connectURI}/files/fs/upload?uploadId=${fileUploadId}&wait=true`)
      .toPromise();
  }
}
