import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpRequest, HttpEvent } from '@angular/common/http';
import { DrawingsDataAccessConfig } from '../config/drawings-data-access.config';
import { switchMap, switchMapTo, take, filter, concatMapTo } from 'rxjs/operators';
import { Observable, interval, of, throwError, forkJoin } from 'rxjs';
import {
  Drawing,
  TransformMatrix,
  UploadRequestResponse,
  UploadRequest,
  Legend,
  StatusType,
} from '@hcworkspace/shared/drawings/model';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/scales/model';
import { Scale } from '@hcworkspace/data-models/estimate-models';

export interface UploadDocument {
  documentId: string;
  estimateId: string;
  scaleId: string;
}

@Injectable({
  providedIn: 'root',
})
export class DrawingsService {
  constructor(private drawingsConfig: DrawingsDataAccessConfig, private httpClient: HttpClient) {}

  getDrawingsForEstimate(estimateId: string): Observable<Drawing[]> {
    return this.httpClient.get<Drawing[]>(`${this.drawingsConfig.drawingsURI}/drawing/list/${estimateId}`);
  }

  saveDocumentToConvert(documentId: string, estimateId: string) {
    return this.httpClient.put<UploadDocument>(`${this.drawingsConfig.drawingsURI}/document`, {
      documentId,
      estimateId,
      scaleId: NOT_SET_SCALE_ID,
    });
  }

  convertDrawing(convertId: string, fileName: string, estimateId: string, userId: string) {
    fileName = fileName.replace(/\.pdf$/i, '');

    // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
    type beginConversion = { convertId: string; fileName: string; userId: string };
    // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
    type queryConversion = { completed: boolean; failed: boolean };

    const createDocument$ = this.saveDocumentToConvert(convertId, estimateId);

    const beginConvert = () =>
      this.httpClient.post<beginConversion>(`${this.drawingsConfig.drawingsConvertURI}/convert`, {
        convertId,
        fileName,
        userId,
      });

    const query$ = this.httpClient.get<queryConversion>(
      `${this.drawingsConfig.drawingsConvertURI}/convert/query/${convertId}`
    );

    return createDocument$.pipe(
      switchMap(beginConvert),
      switchMapTo(
        interval(2000).pipe(
          concatMapTo(query$),
          filter((data) => data.completed !== null || data.failed === true)
        )
      ),
      take(1),
      switchMap((data) => (data.failed === true ? throwError(new Error('drawing conversion failed')) : of(true)))
    );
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
}
