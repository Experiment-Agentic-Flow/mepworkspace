import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { DRAWINGS_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { RestoreDrawingVersionRequest, VersionDrawingRequest } from '@hcworkspace/shared/estimating/drawings/model';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class VersionDrawingsService {
  constructor(
    @Inject(DRAWINGS_BASE_URI) private drawingsBaseUri,
    private httpClient: HttpClient
  ) {}

  orchestrateCopyAnnotationsToNewDrawing(versionDrawingRequests: VersionDrawingRequest[]) {
    return this.httpClient.post(`${this.drawingsBaseUri}/v2/drawing/versions`, versionDrawingRequests);
  }

  orchestrateCopyAnnotationsCancelRequested(correlationIds: string[], estimateId: string) {
    return this.httpClient.post(`${this.drawingsBaseUri}/v2/drawing/cancelVersions`,
        {
          correlationIds,
          estimateId
        }
    );
  }

  restoreDrawingVersion(restoreDrawingVersionRequest: RestoreDrawingVersionRequest) {
    return this.httpClient.post(`${this.drawingsBaseUri}/v2/drawing/versions/restore`, restoreDrawingVersionRequest);
  }
}
