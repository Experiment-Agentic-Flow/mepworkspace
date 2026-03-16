import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import { FileJob, FileJobPriority, FileJobStatus } from '@hcworkspace/building-materials/file-processing/model';

@Injectable({
  providedIn: 'root',
})
export class FileProcessingJobService {
  private readonly httpClient = inject(HttpClient);

  private readonly baseUri = 'url';

  getFiles(mockResponse: boolean = true): Observable<FileJob[]> {
    // TODO: Remove mock block once BE is hosted.
    if (mockResponse) {
      return of([]).pipe(delay(1000));
    }

    return this.httpClient.get<FileJob[]>(`${this.baseUri}/fileProcessingJobs`);
  }
}
