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

    return this.httpClient.get(`${this.annotationsConfig.drawingCompareSettings.drawingCompareURI}/manual`,{params:parameters});
  }

  automaticallyAlignDrawings(image1Url, image2Url, features, percent, baseMatrix = null, rotation = null) {
    let paramString = `?image1=${image1Url}&image2=${image2Url}&features=${features}&percent=${percent}`;

    if(baseMatrix) {
      paramString += `&matrix=${baseMatrix}`;
    }

    if(rotation) {
      paramString += `&rotation=${rotation}`;
    }

    return this.httpClient.get(`${this.annotationsConfig.drawingCompareSettings.drawingCompareURI}/auto${paramString}`);
  }
}
