import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpRequest, HttpEvent } from '@angular/common/http';
import { DrawingsDataAccessConfig } from '../config/drawings-data-access.config';
import { switchMap, switchMapTo, take, filter, concatMapTo } from 'rxjs/operators';
import { Observable, interval, of, throwError } from 'rxjs';
import { Drawing } from '../models/drawing-model';
import { UploadRequestResponse } from '../models/upload-request-response';
import { HubConnection, HubConnectionBuilder } from '@aspnet/signalr';

@Injectable({
  providedIn: 'root'
})
export class DrawingsService {
  connectionIsEstablished: boolean;
  connectionEstablished: any;
  messageReceived: any;

  constructor(
    private drawingsConfig: DrawingsDataAccessConfig,
    private httpClient: HttpClient) { }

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
    return this.httpClient.post<UploadRequestResponse>(`${cloudUrl}?estimate-id=${estimateId}&convert-to=${convertTo}&file-name=${file.name}`, null, {
      
      // todo: delete this
      headers: { 'Uuid': 'dummy' }
    });
  }

  uploadDrawing(response: UploadRequestResponse, file: File) {
    var secureUrl = response.sharedUploadUrl;

    const headers = new HttpHeaders({
      'Skip-Intercept': 'true',
      'x-ms-blob-type': 'BlockBlob'
      // 'Access-Control-Allow-Credentials': 'true',
      // 'Access-Control-Allow-Origin': '*',
      // 'Access-Control-Allow-Methods': '*',
      // 'Access-Control-Request-Headers': '*'
    });

    const req = new HttpRequest('PUT', secureUrl, file,
      {
        headers: headers
      });

    //this.activateSignalRConnection("http://localhost:7071/api", response.accessToken, file.name);

    return this.httpClient.request(req);
  }

  activateSignalRConnection(url: string, accessToken: string, fileName: string) {
    this._hubConnection = new HubConnectionBuilder()
      .withUrl(url, {
        accessTokenFactory: () => accessToken
      })
      .build();

    this._hubConnection
      .start().then(() => {
        this.connectionIsEstablished = true;
        console.log('Hub connection started');
        this.connectionEstablished.emit(true);
      }).catch(err => {
        console.log('Error while establishing connection, retrying...' + err);
      });

    this._hubConnection.on(fileName, (x: string, receivedMessage: string) => {
      console.log(x);
      console.log(receivedMessage);
    });
  }

  private _hubConnection: HubConnection;

  queryUploadedDrawing(cloudUrl: string, conversionId: string, estimateId: string) {
    return this.httpClient.get(`${cloudUrl}/?conversion-id=${conversionId}`);
  }
}
