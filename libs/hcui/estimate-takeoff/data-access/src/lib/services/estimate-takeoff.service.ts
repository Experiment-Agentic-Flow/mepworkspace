import { EstimateTakeoffConfig } from './../config/estimate-takeoff.config';
import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EstimateTakeoffService {

  constructor(@Inject(EstimateTakeoffConfig) private env: EstimateTakeoffConfig,
  private httpClient: HttpClient) { }

  deleteTakeoffByGroupId(drawingId, groupId): Observable<any> {
    return this.httpClient.delete<any>(
      this.env.takeoffV2_URI + '/takeoff/records/' + drawingId + '/' + groupId
    );
  }
}
