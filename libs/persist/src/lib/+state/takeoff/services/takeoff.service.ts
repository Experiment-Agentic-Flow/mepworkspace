import { Injectable, Inject } from '@angular/core';
import { CANVAS_OBJECT_GROUP_TYPE } from '../interfaces/canvasObjects';
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { PersistConfigService } from '../../../config/services/persist-config.service';
import { PersistConfig } from '../../../config/models/PersistConfig';
import { TakeoffDataModel, TakeoffView } from '../models/takeoff-model';

@Injectable({
  providedIn: 'root'
})
export class TakeoffService {
  constructor(@Inject(PersistConfigService) public env: PersistConfig, private httpClient: HttpClient, private logsFacade: LogsFacade) {}

  //devnote: retired from ticksheet use in favor of getAllTakeoffRecordsByDrawingId but still called elsewhere
  getAllTakeoffByDrawingId(drawingId): Observable<TakeoffDataModel[]> {
    return this.httpClient
      .get<TakeoffDataModel[]>(this.env.takeoffURI + '/takeoff/' + drawingId)
      .pipe(catchError(this.handleError('getAllTakeoffByDrawingId', [])));
  }


  getAllTakeoffRecordsByDrawingId(drawingId): Observable<TakeoffView> {
    return this.httpClient.get<TakeoffView>(this.env.takeoffURI + '/takeoff/records/' + drawingId);
  }

  saveTakeoffRecords(takeoff): Observable<TakeoffView> {
    return this.httpClient
      .put<TakeoffView>(this.env.takeoffURI + '/takeoff/records', takeoff);
  }

  deleteTakeoffByGroupId(drawingId, groupId): Observable<TakeoffView> {
    return this.httpClient
      .delete<TakeoffView>(this.env.takeoffURI + '/takeoff/records/' + drawingId + '/' + groupId);
  }

  changeTakeoffScaleByDrawingId(drawingId, scale): Observable<any> {
    //quick hack to see if I can get this to post
    //TODO stop treating scale length values as strings, wtf
    scale.screenLength = parseFloat(scale.screenLength);
    scale.drawingLength = parseFloat(scale.drawingLength);
    return this.httpClient
      .post(this.env.takeoffURI + '/takeoff/recordsscale/' + drawingId, scale)
      .pipe(catchError(this.handleError('getAllTakeoffByDrawingId', [])));
  }

  public getTakeoffObjectTypes() {
    return [CANVAS_OBJECT_GROUP_TYPE.connectedLine, CANVAS_OBJECT_GROUP_TYPE.pointGroup];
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
    return [CANVAS_OBJECT_GROUP_TYPE.rectangleWorkspace, CANVAS_OBJECT_GROUP_TYPE.stickyNote];
  }

  public getVertexEditableObjectTypes() {
    return [CANVAS_OBJECT_GROUP_TYPE.pointGroup, CANVAS_OBJECT_GROUP_TYPE.dimensionLine];
  }

  /**
   * Handle Http operation that failed.
   * Let the app continue.
   * @param operation - name of the operation that failed
   * @param result - optional value to return as the observable result
   */
  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      // TODO: send the error to remote logging infrastructure
      console.error(error); // log to console instead

      // TODO: better job of transforming error for user consumption
      this.logsFacade.saveLog('${operation} failed: ${error.message}', 'error');
      // Let the app keep running by returning an empty result.
      return of(result as T);
    };
  }
}
