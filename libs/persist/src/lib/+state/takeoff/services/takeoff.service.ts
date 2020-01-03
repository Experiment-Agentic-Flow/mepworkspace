import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { PersistConfigService } from '../../../config/services/persist-config.service';
import { PersistConfig } from '../../../config/models/PersistConfig';
import { TakeoffDataModel, TakeoffView } from '../models/takeoff-model';

@Injectable({
  providedIn: 'root'
})

export class TakeoffService {

  private useV2: boolean = this.env.useTakeoffV2;

  constructor(@Inject(PersistConfigService) public env: PersistConfig, private httpClient: HttpClient) { }

  //devnote: retired from ticksheet use in favor of getAllTakeoffRecordsByDrawingId but still called elsewhere
  getAllTakeoffByDrawingId(drawingId): Observable<TakeoffDataModel[]> {
    return this.httpClient
      .get<TakeoffDataModel[]>(this.env.takeoffURI + '/takeoff/' + drawingId);

  }

  getAllTakeoffRecordsByDrawingId(drawingId): Observable<TakeoffView> {
    if (this.useV2) {
      return this.httpClient.get<TakeoffView>(this.env.takeoffV2_URI + '/takeoff/records/' + drawingId);
    }
    else {
      return this.httpClient.get<TakeoffView>(this.env.takeoffURI + '/takeoff/records/' + drawingId);
    }
  }

  saveTakeoffRecords(takeoff): Observable<TakeoffView> {
    if (this.useV2) {
      return this.httpClient.put<TakeoffView>(this.env.takeoffV2_URI + '/takeoff/records', takeoff);
    }
    else {
      return this.httpClient.put<TakeoffView>(this.env.takeoffURI + '/takeoff/records', takeoff);
    }
  }

  deleteTakeoffByGroupId(drawingId, groupId): Observable<TakeoffView> {
    if (this.useV2) {
      return this.httpClient.delete<TakeoffView>(this.env.takeoffV2_URI + '/takeoff/records/' + drawingId + '/' + groupId);
    }
    else {
      return this.httpClient.delete<TakeoffView>(this.env.takeoffURI + '/takeoff/records/' + drawingId + '/' + groupId);
    }
  }

  changeTakeoffScaleByDrawingId(drawingId, scale): Observable<any> {

    scale.screenLength = parseFloat(scale.screenLength);
    scale.drawingLength = parseFloat(scale.drawingLength);

    if (this.useV2) {
      return this.httpClient
      .post(this.env.takeoffV2_URI + '/takeoff/recordsscale/' + drawingId, scale);

    }
    else {
      return this.httpClient
      .post(this.env.takeoffURI + '/takeoff/recordsscale/' + drawingId, scale);

    }
  }
}
