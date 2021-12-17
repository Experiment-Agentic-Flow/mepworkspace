import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import { Observable, of } from 'rxjs';
import { AnnotationsConfig } from '../config/annotations.config';
import { AnnotationGroup, Annotation, AnnotationGroupSaveObject } from '@hcworkspace/shared/annotations/model';

@Injectable({
  providedIn: 'root'
})
export class AnnotationsService {

  headers = { headers: { 'No-Toast-On-Error' : 'true' }} ;

  constructor(
    @Inject(AnnotationsConfig) private annotationsConfig: AnnotationsConfig,
    private logsFacade: LogsFacade,
    private httpClient: HttpClient
  )
  {}

  getAnnotationsTemplate(): Observable<Annotation>{
    let annotationTemplate = <Annotation>JSON.parse(this.getAnnotationTemplateData())
    return of(annotationTemplate);
  }

  private getAnnotationTemplateData(): string {
     return `{
       "type":"triangle",
       "version":1,
       "originX":"center",
       "originY":"center",
       "left": "-240.67",
       "top": "-115.68",
       "width": "20",
       "height": "20",
       "fill":"#A51D25",
       "stroke":"#A51D25",
       "strokeWidth": "3",
       "strokeDashArray":null,
       "strokeLineCap":"butt",
       "strokeDashOffset": "0",
       "strokeLineJoin":"miter",
       "strokeMiterLimit": "4",
       "scaleX": "1",
       "scaleY": "1",
       "angle":306.43,
       "flipX":false,
       "flipY":false,
       "opacity": "1",
       "shadow":null,
       "visible":true,
       "clipTo":null,
       "backgroundColor":"",
       "fillRule":"nonzero",
       "paintFirst":"fill",
       "globalCompositeOperation":"source-over",
       "transformMatrix":null,
       "skewX": "0",
       "skewY": "0",
       "drawingId":"b6970534-ff7d-4759-9d20-8b51aa9ad56e",
       "id":"fa4f3981-fadf-49fa-9d25-4173a97287d8",
       "groupId":"383facca-593e-46e1-ad3a-d32ce1b26588",
       "groupType":"arrow",
       "ordinal": "0",
       "counted":true,
       "elevation": "0",
       "rawLength": "0",
       "length": "0",
       "locked":false,
       "isoLength": "0",
       "detailScale":null,
       "isIsometric":false,
       "linePattern":{
          "name":"Solid",
          "strokeDashArray":null
       },
       "hidden":false,
       "baseStroke":"#A51D25",
       "baseVertexStroke":"#A51D25",
       "baseFill":"#A51D25",
       "baseStrokeDashArray":null,
       "systemId":"",
       "picklistId":"",
       "supportHover":false,
       "connectionIds":[
          {
             "attach":"end",
             "lineId":"a65be8c6-4d7b-46b7-8651-58e07f8dbdc2",
             "mirrorObjId":"db21332e-2d64-40aa-97ea-805fc74a0ed5"
          }
       ]
    }`
  }

  saveAnnotationGroup(annotationGroup: AnnotationGroup) {
    const formData = new FormData();
    formData.append('values', JSON.stringify(annotationGroup));
    return this.httpClient.post(this.annotationsConfig.annotationsURI + '/annotations', annotationGroup);
  }

  saveNonTakeoffAnnotationGroup(annotationGroup: AnnotationGroup) {
    const formData = new FormData();
    formData.append('values', JSON.stringify(annotationGroup));
    return this.httpClient.post(this.annotationsConfig.annotationsURI + '/annotations/nontakeoffannotations', annotationGroup);
  }

  saveAnnotationGroups(annotationGroupSaveObjects: AnnotationGroupSaveObject[]) {
    const headers = { headers: { 'No-Toast-On-Error': 'true' } };
    return this.httpClient.post(this.annotationsConfig.annotationsURI + '/annotations/annotationgroups', annotationGroupSaveObjects, headers);
  }

  loadAnnotationsForDrawing(drawingId: string) {
    return this.httpClient.get(this.annotationsConfig.annotationsURI + '/annotations/drawing/' + drawingId);
  }

  deleteAnnotationGroupByEstimateLineItemId(estimateLineItemId: string) {
    const formData = new FormData();
    const httpOptions = {
      headers: new HttpHeaders({ 'No-Toast-On-Error': 'true' }),
      body: formData,
    };
    return this.httpClient.delete(this.annotationsConfig.annotationsURI + '/annotations/line-item/' + estimateLineItemId, httpOptions);
  }

  deleteAnnotationGroupById(id: string) {
    return this.httpClient.delete(this.annotationsConfig.annotationsURI + '/annotations/' + id);
  }

  updateAnnotationsOnScaleChange(drawingId: string, scaleMultiplierRatio: number) {
    return this.httpClient.post( `${this.annotationsConfig.annotationsURI}/annotations/change-scale/${drawingId}`, scaleMultiplierRatio);
  }

}
