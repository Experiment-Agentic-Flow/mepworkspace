import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import { Observable, of } from 'rxjs';
import { AnnotationsConfig } from '../config/annotations.config';
import { AnnotationGroup, Annotation, AnnotationGroupSaveObject, MultiPageRunProperties } from '@hcworkspace/shared/annotations/model';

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
    return of([
      1.4521995921818045,
      -0.038179240682081825,
      -70.48335474991482,
      0.03817924068208184,
      1.4521995921818045,
      27.891807674424484,
      0.0,
      0.0,
      0.9999999999999999
  ])
    //return this.httpClient.get(`${this.annotationsConfig.drawingCompareURI}/${points}`);
  }
}
