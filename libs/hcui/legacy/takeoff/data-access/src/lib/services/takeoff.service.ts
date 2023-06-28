import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import {
  TakeoffView,
} from '@hcworkspace/hcui/legacy/takeoff/model';
import { TakeoffConfig } from '../config/takeoff.config';

@Injectable({
  providedIn: 'root',
})
export class TakeoffService {
  constructor(
    @Inject(TakeoffConfig) private env: TakeoffConfig,
    private httpClient: HttpClient
  ) {}

  getAllTakeoffRecordsByDrawingId(drawingId): Observable<TakeoffView> {
    return this.httpClient.get<TakeoffView>(this.env.takeoffV2_URI + '/takeoff/records/' + drawingId);
  }
}
