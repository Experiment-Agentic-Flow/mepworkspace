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
  
  manuallyAlignDrawings(points: []) {
    return this.httpClient.get(`${this.annotationsConfig.drawingCompareURI}/${points}`);
  }
}
