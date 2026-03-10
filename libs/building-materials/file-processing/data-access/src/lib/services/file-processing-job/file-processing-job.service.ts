import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import {
  FileProcessingJob,
  FileProcessingJobStatus,
  FileProcessingJobStepName,
  FileProcessingJobStepStatus,
  JobPriority,
  Country,
  Currency,
} from '@hcworkspace/building-materials/file-processing/model';

@Injectable({
  providedIn: 'root',
})
export class FileProcessingJobService {
  private readonly httpClient = inject(HttpClient);

  private readonly baseUri = 'url';

  getFiles(mockResponse: boolean = true): Observable<FileProcessingJob[]> {
    // TODO: Remove mock block once BE is hosted.
    if (mockResponse) {
      const mockFiles: FileProcessingJob[] = [
        {
          id: '1',
          fileNo: 1,
          fileName: 'acme-products-2026.xlsx',
          manufacturerName: 'Acme Corp',
          status: FileProcessingJobStatus.InProgress,
          statusDetail: 'Processing ingestion step',
          activeStep: FileProcessingJobStepName.Ingestion,
          steps: [
            { name: FileProcessingJobStepName.Ingestion, status: FileProcessingJobStepStatus.Completed },
            { name: FileProcessingJobStepName.Mapping, status: FileProcessingJobStepStatus.Completed },
            {
              name: FileProcessingJobStepName.BusinessRulesConfiguration,
              status: FileProcessingJobStepStatus.InProgress,
            },
            { name: FileProcessingJobStepName.RawDataTransformation, status: FileProcessingJobStepStatus.NotStarted },
            { name: FileProcessingJobStepName.MatchingAndComparison, status: FileProcessingJobStepStatus.NotStarted },
          ],
          priority: null,
          priceEffectiveAt: '2026-04-01T00:00:00.000Z',
          updatedAt: '2026-03-09T08:00:00.000Z',
          uploadedBy: 'john.doe@example.com',
          countries: [Country.US],
          currency: Currency.USD,
          ucc: '879898',
          assignedTo: 'John Doe',
          uploadedAt: '2026-03-01T09:00:00.000Z',
        },
        {
          id: '2',
          fileNo: 2,
          fileName: 'trimble-catalog-q1.csv',
          manufacturerName: 'Northern Supplies Ltd',
          status: FileProcessingJobStatus.Completed,
          statusDetail: 'All steps completed successfully',
          activeStep: null,
          steps: [
            { name: FileProcessingJobStepName.Ingestion, status: FileProcessingJobStepStatus.Completed },
            { name: FileProcessingJobStepName.Mapping, status: FileProcessingJobStepStatus.Completed },
            {
              name: FileProcessingJobStepName.BusinessRulesConfiguration,
              status: FileProcessingJobStepStatus.InProgress,
            },
            { name: FileProcessingJobStepName.RawDataTransformation, status: FileProcessingJobStepStatus.NotStarted },
            { name: FileProcessingJobStepName.MatchingAndComparison, status: FileProcessingJobStepStatus.NotStarted },
          ],
          priority: JobPriority.High,
          priceEffectiveAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-03-08T14:30:00.000Z',
          uploadedBy: 'jane.smith@example.com',
          countries: [Country.US, Country.Canada],
          currency: Currency.USD,
          ucc: '879829',
          assignedTo: 'John Doe',
          uploadedAt: '2026-03-01T10:00:00.000Z',
        },
        {
          id: '3',
          fileNo: 3,
          fileName: 'vendors-canada-2026.xlsx',
          manufacturerName: 'Northern Supplies Ltd',
          status: FileProcessingJobStatus.Failed,
          statusDetail: 'Mapping step failed: invalid column headers',
          activeStep: FileProcessingJobStepName.Mapping,
          steps: [
            { name: FileProcessingJobStepName.Ingestion, status: FileProcessingJobStepStatus.Completed },
            { name: FileProcessingJobStepName.Mapping, status: FileProcessingJobStepStatus.Completed },
            {
              name: FileProcessingJobStepName.BusinessRulesConfiguration,
              status: FileProcessingJobStepStatus.Failed,
            },
            { name: FileProcessingJobStepName.RawDataTransformation, status: FileProcessingJobStepStatus.NotStarted },
            { name: FileProcessingJobStepName.MatchingAndComparison, status: FileProcessingJobStepStatus.NotStarted },
          ],
          priority: JobPriority.Medium,
          updatedAt: '2026-03-07T11:15:00.000Z',
          uploadedBy: 'bob.martin@example.com',
          countries: [Country.Canada],
          currency: Currency.CAD,
          ucc: '879827',
          assignedTo: 'John Doe',
          uploadedAt: '2026-03-02T09:30:00.000Z',
        },
        {
          id: '4',
          fileNo: 4,
          fileName: 'electrical-components-v3.xlsx',
          manufacturerName: 'CoolAir Manufacturing',
          status: FileProcessingJobStatus.Completed,
          statusDetail: 'Completed with 12 unmatched records',
          activeStep: null,
          steps: [
            { name: FileProcessingJobStepName.Ingestion, status: FileProcessingJobStepStatus.Completed },
            { name: FileProcessingJobStepName.Mapping, status: FileProcessingJobStepStatus.Completed },
            {
              name: FileProcessingJobStepName.BusinessRulesConfiguration,
              status: FileProcessingJobStepStatus.InProgress,
            },
            { name: FileProcessingJobStepName.RawDataTransformation, status: FileProcessingJobStepStatus.NotStarted },
            { name: FileProcessingJobStepName.MatchingAndComparison, status: FileProcessingJobStepStatus.NotStarted },
          ],
          priority: JobPriority.Medium,
          priceEffectiveAt: '2026-03-15T00:00:00.000Z',
          updatedAt: '2026-03-09T06:45:00.000Z',
          uploadedBy: 'alice.wang@example.com',
          countries: [Country.US],
          currency: Currency.USD,
          ucc: '879825',
          assignedTo: 'John Doe',
          uploadedAt: '2026-03-03T14:20:00.000Z',
        },
        {
          id: '5',
          fileNo: 5,
          fileName: 'plumbing-fixtures-2026.xlsx',
          manufacturerName: 'CoolAir Manufacturing',
          status: FileProcessingJobStatus.InProgress,
          steps: [
            { name: FileProcessingJobStepName.Ingestion, status: FileProcessingJobStepStatus.Completed },
            { name: FileProcessingJobStepName.Mapping, status: FileProcessingJobStepStatus.Completed },
            {
              name: FileProcessingJobStepName.BusinessRulesConfiguration,
              status: FileProcessingJobStepStatus.InProgress,
            },
            { name: FileProcessingJobStepName.RawDataTransformation, status: FileProcessingJobStepStatus.NotStarted },
            { name: FileProcessingJobStepName.MatchingAndComparison, status: FileProcessingJobStepStatus.NotStarted },
          ],
          priority: JobPriority.High,
          updatedAt: '2026-03-09T09:00:00.000Z',
          uploadedBy: 'carlos.ruiz@example.com',
          countries: [Country.US, Country.Canada],
          ucc: '879823',
          assignedTo: 'John Doe',
          uploadedAt: '2026-03-04T08:00:00.000Z',
        },
        {
          id: '6',
          fileNo: 6,
          fileName: 'hvac-parts-terminated.xlsx',
          manufacturerName: 'CoolAir Manufacturing',
          status: FileProcessingJobStatus.Terminated,
          statusDetail: 'Job terminated by user',
          activeStep: null,
          steps: [
            { name: FileProcessingJobStepName.Ingestion, status: FileProcessingJobStepStatus.Completed },
            { name: FileProcessingJobStepName.Mapping, status: FileProcessingJobStepStatus.Completed },
            {
              name: FileProcessingJobStepName.BusinessRulesConfiguration,
              status: FileProcessingJobStepStatus.InProgress,
            },
            { name: FileProcessingJobStepName.RawDataTransformation, status: FileProcessingJobStepStatus.NotStarted },
            { name: FileProcessingJobStepName.MatchingAndComparison, status: FileProcessingJobStepStatus.NotStarted },
          ],
          priority: null,
          priceEffectiveAt: '2026-06-01T00:00:00.000Z',
          updatedAt: '2026-03-06T16:00:00.000Z',
          uploadedBy: 'diana.lee@example.com',
          countries: [Country.Canada],
          currency: Currency.CAD,
          ucc: '879821',
          assignedTo: 'John Doe',
          uploadedAt: '2026-03-05T12:00:00.000Z',
        },
      ];

      return of(mockFiles).pipe(delay(1000));
    }

    return this.httpClient.get<FileProcessingJob[]>(`${this.baseUri}/fileProcessingJobs`);
  }
}
