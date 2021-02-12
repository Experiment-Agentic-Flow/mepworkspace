import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Annotation } from '../models/Annotation.model';
import { AnnotationGroup } from '../models/annotation-group.model';



@Injectable({
  providedIn: 'root'
})
export class AnnotationsService {

  headers = { headers: { 'No-Toast-On-Error' : 'true' }} ;

  //constructor(@Inject(AnnotationsConfig) private env: AnnotationsConfig, private httpClient: HttpClient) { }

  // getAnnotations(estimateId: string, drawingId: string): Observable<AnnotationGroup[]> {
  //   //return this.httpClient.get<AnnotationGroup[]>(this.env.AnnotationsURI, this.headers);
  //   return of(this.getAnnotationData());


  // }

  getAnnotationsTemplate(): Observable<any>{

    var annotationTemplate = JSON.parse(this.getAnnotationTemplateData())
    return of(annotationTemplate);

  }

  private getAnnotationTemplateData(){
     return `{
       "type":"triangle",
       "version":1,
       "originX":"center",
       "originY":"center",
       "left":-240.67,
       "top":-115.68,
       "width":20,
       "height":20,
       "fill":"#A51D25",
       "stroke":"#A51D25",
       "strokeWidth":3,
       "strokeDashArray":null,
       "strokeLineCap":"butt",
       "strokeDashOffset":0,
       "strokeLineJoin":"miter",
       "strokeMiterLimit":4,
       "scaleX":1,
       "scaleY":1,
       "angle":306.43,
       "flipX":false,
       "flipY":false,
       "opacity":1,
       "shadow":null,
       "visible":true,
       "clipTo":null,
       "backgroundColor":"",
       "fillRule":"nonzero",
       "paintFirst":"fill",
       "globalCompositeOperation":"source-over",
       "transformMatrix":null,
       "skewX":0,
       "skewY":0,
       "drawingId":"b6970534-ff7d-4759-9d20-8b51aa9ad56e",
       "id":"fa4f3981-fadf-49fa-9d25-4173a97287d8",
       "groupId":"383facca-593e-46e1-ad3a-d32ce1b26588",
       "groupType":"arrow",
       "ordinal":0,
       "counted":true,
       "elevation":0,
       "rawLength":0,
       "length":0,
       "locked":false,
       "isoLength":0,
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
             "mirror":true,
             "mirrorObjId":"db21332e-2d64-40aa-97ea-805fc74a0ed5"
          }
       ]
    }`
  }

  // saveAnnotation(Annotation: Annotation): Observable<Annotation> {
  //   return this.httpClient.put<Annotation>(this.env.AnnotationsURI, Annotation, this.headers);
  // }

  // deleteAnnotation(AnnotationId: string) {
  //   return this.httpClient.delete(`${this.env.AnnotationsURI}/${AnnotationId}`, this.headers);
  // }

  private getAnnotationData() : AnnotationGroup[]{
    return <AnnotationGroup[]>[
      {
        id: "ag_123456",
        drawingId: "draw_123465",
        estimateId: "estimate_1234646",
        estimateLineItemId: "lineItem_123565461",
        annotations: [
          {
            id: "an_1",
            type: "",
            left: "",
            top: "",
            linePattern: "",
            fill: "",
            stroke: "",
            version: ""
          }
        ]
      }
    ]




  }

}
