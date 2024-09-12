import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { DRAWINGS_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { VersionDrawingRequest } from '@hcworkspace/shared/estimating/drawings/model';

@Injectable({
  providedIn: 'root',
})
export class VersionDrawingsService {
  constructor(
    @Inject(DRAWINGS_BASE_URI) private drawingsBaseUri,
    private httpClient: HttpClient
  ) {}

  orchestrateCopyAnnotationsToNewDrawing(versionDrawingRequest: VersionDrawingRequest) {
    return this.httpClient.post(`${this.drawingsBaseUri}/v2/drawing/versions`, 
        { 
          correlationId: versionDrawingRequest.correlationId,
          originalDrawingId: versionDrawingRequest.originalDrawingId, 
          revisedDrawingId: versionDrawingRequest.revisedDrawingId, 
          transformMatrix: versionDrawingRequest.matrix,
          estimateId: versionDrawingRequest.estimateId
        }
    );
  }
}
