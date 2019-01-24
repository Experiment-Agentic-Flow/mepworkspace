import { PersistConfig } from '@hcworkspace/persist';
import { PersistConfigService } from './../../config/services/persist-config.service';
import { Injectable, Inject } from '@angular/core';
import { CANVAS_OBJECT_GROUP_TYPE } from '../interfaces/canvasObjects';
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class TakeoffService {


  constructor(@Inject(PersistConfigService)public env: PersistConfig, private httpClient: HttpClient) { }


  getAllTakeoffByDrawingId(drawingId): Observable<any> {
    // return this.httpClient.get(this.env.takeoffURI + '/audit/' + drawingId).pipe(
    return this.httpClient.get(this.env.takeoffURI + '/takeoff/' + drawingId).pipe(
      catchError(this.handleError('getAllTakeoffByDrawingId', []))
    );
  }

  // filterTakeoffByDrawingId(drawingId, filter): Observable<any> {
  //   return this.httpClient.post(this.env.takeoffURI +'filter/' + drawingId, filter).pipe(
  //     catchError(this.handleError('filterTakeoffByDrawingId', []))
  //   );
  // }

  saveTakeoff(takeoff): Observable<any> {
    // return this.httpClient.put(this.env.takeoffURI + '/audit/', takeoff).pipe(
    return this.httpClient.put(this.env.takeoffURI + '/takeoff/', takeoff).pipe(
      catchError(this.handleError('saveTakeoff', []))
    );
  }

  //devnote: this endpoint not being used at moment
  // deleteTakeoffById(drawingId, takeoffId): Observable<any> {
  //   return this.httpClient.delete(this.env.takeoffURI + drawingId +'/' + takeoffId).pipe(
  //     catchError(this.handleError('deleteTakeoffById', []))
  //   );
  // }

  deleteAllTakeoffByIds(drawingId, takeoffIds): Observable<any> {
    // return this.httpClient.delete(this.env.takeoffURI +'/audit/'+ drawingId + '/' + takeoffIds).pipe(
    return this.httpClient.delete(this.env.takeoffURI +'/takeoff/'+ drawingId + '/' + takeoffIds).pipe(
      catchError(this.handleError('deleteTakeoffById', []))
    );
  }

  changeTakeoffScaleByDrawingId(drawingId, scale): Observable<any> {
    //quick hack to see if I can get this to post
    //TODO stop treating scale length values as strings, wtf
    scale.screenLength = parseFloat(scale.screenLength);
    scale.drawingLength = parseFloat(scale.drawingLength);
    return this.httpClient.post(this.env.takeoffURI + '/takeoff/scale/' + drawingId, scale).pipe(
      catchError(this.handleError('getAllTakeoffByDrawingId', []))
    );
  }

  public getTakeoffObjectTypes() {
    return [
      CANVAS_OBJECT_GROUP_TYPE.connectedLine,
      CANVAS_OBJECT_GROUP_TYPE.pointGroup
    ];
  }

  public getStyleEditableObjectTypes() {
    return [
      CANVAS_OBJECT_GROUP_TYPE.arrowLine,
      CANVAS_OBJECT_GROUP_TYPE.circle,
      CANVAS_OBJECT_GROUP_TYPE.connectedLine,
      CANVAS_OBJECT_GROUP_TYPE.connectedPolygon,
      CANVAS_OBJECT_GROUP_TYPE.dimensionLine,
      CANVAS_OBJECT_GROUP_TYPE.highlighter,
      CANVAS_OBJECT_GROUP_TYPE.pointGroup,
      CANVAS_OBJECT_GROUP_TYPE.polygon,
      CANVAS_OBJECT_GROUP_TYPE.rectangle,
      CANVAS_OBJECT_GROUP_TYPE.rectangleWorkspace,
      CANVAS_OBJECT_GROUP_TYPE.stickyNote
    ];
  }

  public getTextEditableObjectTypes() {
    return [
      CANVAS_OBJECT_GROUP_TYPE.rectangleWorkspace,
      CANVAS_OBJECT_GROUP_TYPE.stickyNote
    ];
  }

  public getVertexEditableObjectTypes() {
    return [
      CANVAS_OBJECT_GROUP_TYPE.pointGroup,
      CANVAS_OBJECT_GROUP_TYPE.dimensionLine
    ];
  }

    /**
 * Handle Http operation that failed.
 * Let the app continue.
 * @param operation - name of the operation that failed
 * @param result - optional value to return as the observable result
 */
private handleError<T> (operation = 'operation', result?: T) {
  return (error: any): Observable<T> => {

    // TODO: send the error to remote logging infrastructure
    console.error(error); // log to console instead

    // TODO: better job of transforming error for user consumption
    //this.toastService.error(`${operation} failed: ${error.message}`);
    // Let the app keep running by returning an empty result.
    return of(result as T);
  };
}
}
