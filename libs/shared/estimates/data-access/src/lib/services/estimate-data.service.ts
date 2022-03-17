import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Estimate, EstimateWithCustomerId } from '@hcworkspace/shared/estimates/model';
import { LicenseType } from '@hcworkspace/shared/mep-license-v3/model';
import { Observable } from 'rxjs';
import { EstimatesConfig } from '../config/estimates.config';

@Injectable({
  providedIn: 'root',
})
export class EstimateDataService {
  private requestOptions = { headers: {} };
  readonly defaultApplicationId = 'mep';

  constructor(@Inject(EstimatesConfig) private env: EstimatesConfig, private httpClient: HttpClient) {
    this.requestOptions = { headers: { 'X-Application': env.applicationId ?? this.defaultApplicationId } };
  }

  getEstimates(): Observable<Estimate[]> {
    return this.httpClient.get<Estimate[]>(this.env.estimateDataURI + '/list', this.requestOptions);
  }

  getEstimate(id: string): Observable<Estimate> {
    return this.httpClient.get<Estimate>(this.env.estimateDataURI + `/${id}`, this.requestOptions);
  }

  /**
   * @returns a single estimate by id. The estimate may be associated with the current customer (based on
   * authorization claims), or any of the customers that the authorized users has a license to (based on
   * configured license features).
   */
  getEstimateOfAnyCustomer(id: string) {
    const licenseTypeByCoreFeatures = {} as { [coreFeature: string]: string };
    this.env.licenseFeatures?.forEach((feature) => {
      licenseTypeByCoreFeatures[feature.coreFeature] = LicenseType[feature.licenseType];
    });
    return this.httpClient.post<EstimateWithCustomerId>(
      this.env.estimateDataURI + `/getOfAnyCustomer/${id}`,
      { licenseTypeByCoreFeatures },
      this.requestOptions
    );
  }

  createEstimate(estimate: Estimate): Observable<Estimate> {
    return this.httpClient.post<Estimate>(this.env.estimateDataURI, estimate, this.requestOptions);
  }

  deleteEstimate(estimateId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.env.estimateDataURI + '/' + estimateId, this.requestOptions);
  }

  deleteAllEstimatesForProject(projectId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.env.estimateDataURI + '/project/' + projectId);
  }

  updateEstimate(estimate: Estimate): Observable<Estimate> {
    return this.httpClient.put<Estimate>(this.env.estimateDataURI, estimate, this.requestOptions);
  }
}
