import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { AnnotationsConfig } from '../config/annotations.config';
@Injectable({
  providedIn: 'root'
})
export class DrawingCompareService {
  constructor(
    @Inject(AnnotationsConfig) private annotationsConfig: AnnotationsConfig,
    private httpClient: HttpClient
  )
  {}
  
  manuallyAlignDrawings(points: Array<{key: string,value: number}>) {
    let parameters = new HttpParams();
    
    points.forEach((point) => {
      parameters = parameters.set(point.key,point.value);
    });

    return this.httpClient.get(`${this.annotationsConfig.drawingCompareURI}/manual`,{params:parameters});
  }
}
