
import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';

@Injectable({
  providedIn: 'root'
})
export class EstimateTakeoffService {

  constructor(@Inject(EstimateTakeoffConfig) private env: EstimateTakeoffConfig,
  private httpClient: HttpClient) { }

  deleteTakeoffByGroupId(drawingId, groupId): Observable<any> {
    return this.httpClient.delete<any>(
      this.env.estimateLineItemURI + '/records/' + drawingId + '/' + groupId
    );
  }
}
