import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { TakeoffView } from '@hcworkspace/data-models/estimate-models';
import { Observable, of } from 'rxjs';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';


@Injectable({
  providedIn: 'root'
})
export class EstimateTakeoffService {
  constructor(
    @Inject(EstimateTakeoffConfig) private env: EstimateTakeoffConfig,
    private httpClient: HttpClient
  ) {}

  getTakeoff(drawingId: string): Observable<TakeoffView> {
    return this.httpClient.get<TakeoffView>(this.env.takeoffV2_URI + '/takeoff/records/' + drawingId);
  }

  getTakeoffServiceUrl(drawingId: string): string {
    return 'http://localhost:49799/Takeoff/takeoffs/' + drawingId;
  }
}
