import { Inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Scale } from "@hcworkspace/data-models/estimate-models";
import { HttpClient } from '@angular/common/http';
import { ScalesConfig } from '../config/scalesConfig';

@Injectable({
  providedIn: 'root'
})
export class ScalesService {

  constructor(private http: HttpClient, @Inject(ScalesConfig) private env: ScalesConfig){

  }
  getScales(): Observable<any>{
   // const scalesData = <Scale>JSON.parse(this.getScalesData());
   // return of(scalesData);
   return this.http.get(this.env.scalesURI);
  }

  createScale(scale): Observable<any>{
    return this.http.post(this.env.scalesURI, scale.payload);
    //return of(scale.payload);
  }

  deleteScale(scaleId: string): Observable<any> {
    const url = `${this.env.scalesURI}/${scaleId}`;
    return this.http.delete(url);
  }

  // private getScalesData(): string {
  //    return ` [ {"id":132556,"name": "1/32 \\\" = 1 \'" ,"screenLength": 0.125,"screenLengthUoM":"Inches","drawingLength": 8,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132557,"name": "1/16 \\\" = 1\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132558,"name": "3/32\\\" = 1\'","screenLength": 0.25,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "1/8\\\" = 1\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "3/16\\\" = 1\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"} ,
  //               {"id":132552,"name": "1/4\\\" = 1\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "5/6\\\" = 1\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "3/8\\\" = 1\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "1/2\\\" = 1\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "5/8\\\" = 1\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "3/4\\\" = 1\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "7/8\\\" = 1\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "1\\\" = 1\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "1\\\" = 10\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "1\\\" = 20\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "1\\\" = 30\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "1\\\" = 40\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "1\\\" = 50\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "1\\\" = 60\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "1\\\" = 80\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //               {"id":132552,"name": "1 1/2\\\" = 100\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"},
  //              {"id":132552,"name": "3\\\" = 1\'","screenLength": 0.1875,"screenLengthUoM":"Inches","drawingLength": 5,"drawingUoM":"Meters","category":"Metric"}
  //           ]`
  // }

}
