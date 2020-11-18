import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpRequest, HttpEvent } from '@angular/common/http';
import { DrawingsDataAccessConfig } from '../config/drawings-data-access.config';
import { switchMap, switchMapTo, take, filter, concatMapTo } from 'rxjs/operators';
import { Observable, interval, of, throwError } from 'rxjs';
import { Drawing } from '../models/drawing-model';
import { UploadRequestResponse } from '../models/upload-request-response';
import { AzureSignalRService } from './azure-signalr.service';

@Injectable({
  providedIn: 'root'
})
export class DrawingsService {

  constructor(
    private drawingsConfig: DrawingsDataAccessConfig,
    private httpClient: HttpClient,
    private azureSignalRService: AzureSignalRService) { }

  getDrawingsForEstimate(estimateId: string): Observable<Drawing[]> {
    return this.httpClient.get<Drawing[]>(`${this.drawingsConfig.drawingsURI}/drawing/list/${estimateId}`);
  };

  convertDrawing(convertId: string, fileName: string, estimateId: string, userId: string) {

    fileName = fileName.replace(/\.pdf$/i, '');

    // tslint:disable-next-line:interface-over-type-literal
    type beginConversion = { convertId: string, fileName: string, userId: string };
    // tslint:disable-next-line:interface-over-type-literal
    type queryConversion = { completed: boolean, failed: boolean };
    // tslint:disable-next-line:interface-over-type-literal
    type uploadDocument = { documentId: string, estimateId: string, scaleId: string };

    const createDocument$ = this.httpClient.put<uploadDocument>(`${this.drawingsConfig.drawingsURI}/document`, { documentId: convertId, estimateId, scaleId: 'Not Set' });

    const beginConvert = () => this.httpClient.post<beginConversion>(`${this.drawingsConfig.drawingsConvertURI}/convert`, { convertId, fileName, userId });

    const query$ = this.httpClient.get<queryConversion>(`${this.drawingsConfig.drawingsConvertURI}/convert/query/${convertId}`);

    return createDocument$.pipe(
      switchMap(beginConvert),
      switchMapTo(interval(2000).pipe(
        concatMapTo(query$),
        filter((data) => data.completed !== null || data.failed === true)
      )),
      take(1),
      switchMap((data) => data.failed === true ? throwError(new Error('drawing conversion failed')) : of(true)))
  }


  deleteDrawing(drawingId: string) {
    return this.httpClient.delete
      (`${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`);
  }

  updateDrawingName(drawingId: string, newName: string) {
    return this.httpClient.patch(
      `${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`,
      [{ op: 'replace', path: '/name', value: newName }]);
  }

  updateDrawingOrder(drawingId: string, newOrder: number) {
    return this.httpClient.patch(
      `${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`,
      [{ op: 'replace', path: '/order', value: newOrder }]);
  }

  updateDrawingScale(drawingId: string, newScale: any) {
    return this.httpClient.patch(
      `${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`,
      [{ op: 'replace', path: '/scaleId', value: newScale }]);
  }

  updateDrawingRotation(drawingId: string, rotation: any) {
    return this.httpClient.patch(
      `${this.drawingsConfig.drawingsURI}/drawing/${drawingId}`,
      [{ op: 'replace', path: '/rotation', value: rotation }]);
  }

  requestUploadDrawing(cloudUrl: string, convertTo: string, file: File, estimateId: string) {

   // return this.httpClient.get<UploadRequestResponse>(`${cloudUrl}?estimate-id=${estimateId}&convert-to=${convertTo}&file-name=${file.name}`);
    return this.httpClient.get<UploadRequestResponse>(`${cloudUrl}?estimate-id=${estimateId}&convert-to=${convertTo}&file-name=${file.name}`, {
      // todo: delete this
      headers: { 'Uuid': 'dummy' }
    });
  }

  uploadDrawing(response: UploadRequestResponse, file: File){
    //var secureUrl = response.SharedUploadUrl ? response.SharedUploadUrl : response.sharedUploadUrl;
    var secureUrl = response.sharedUploadUrl
    const headers = new HttpHeaders({
      'Skip-Intercept': 'true',
      'x-ms-blob-type': 'BlockBlob',
      'x-ms-meta-drawingdata': response.metadata
    });

    const req = new HttpRequest('PUT', secureUrl, file,
      {
        headers: headers
      });

    var res = this.httpClient.request(req);

    this.azureSignalRService.init();

    return res;
  }

  queryUploadedDrawing(cloudUrl: string, conversionId: string, estimateId: string) {
    return this.httpClient.get(`${cloudUrl}/?conversion-id=${conversionId}`);
  }
}
