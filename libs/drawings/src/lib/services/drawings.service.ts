import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DrawingsConfig } from '../config/drawings.config';
import { Drawing } from '../+state/drawings.reducer';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class DrawingsService {

  constructor(private config: DrawingsConfig, private httpClient: HttpClient) { }

  getDrawingForEstimate(estimateId: string) : Observable<Drawing[]> {
    return this.httpClient.get<{ data: Drawing[] }>(this.config.drawingsURI + "/takeoff/drawing/job/" + estimateId)
                          .pipe(map(response => response.data));

  }
}