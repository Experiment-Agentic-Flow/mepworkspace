import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ANNOTATIONS_BASE_URI } from '@hcworkspace/shared/estimating/annotations/tokens';
import { Measurement, MeasurementPatch } from '@hcworkspace/shared/estimating/measurements/model';

@Injectable({
  providedIn: 'root',
})
export class MeasurementService {
  constructor(
    @Inject(ANNOTATIONS_BASE_URI) private annotationsBaseUri,
    private httpClient: HttpClient
  ) {}

  getMeasurementsByEstimateId(estimateId: string) {
    return this.httpClient.get<Measurement[]>(`${this.annotationsBaseUri}/measurements/estimate/${estimateId}`);
  }

  patchMeasurementById(id: string, patch: MeasurementPatch) {
    return this.httpClient.patch<Measurement>(`${this.annotationsBaseUri}/measurements/${id}`, patch);
  }
}
