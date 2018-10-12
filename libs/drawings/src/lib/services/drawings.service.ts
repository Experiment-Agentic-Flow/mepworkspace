import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DrawingsConfig } from '../config/drawings.config';

@Injectable()
export class DrawingService {

  constructor(private config: DrawingsConfig, private httpClient: HttpClient) { }

  getDrawingByJob(jobId: string) {
    return this.httpClient.get<any>(this.config.drawingsURI + "/takeoff/drawing/job/" + jobId)
                          .map(response => response.data);

  }
}