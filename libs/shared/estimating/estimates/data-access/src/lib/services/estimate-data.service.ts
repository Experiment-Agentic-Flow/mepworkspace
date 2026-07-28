import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Inject, Injectable, Signal } from '@angular/core';
import { Estimate, EstimateInfo, EstimateWithCustomerId } from '@hcworkspace/shared/estimating/estimates/model';
import { ESTIMATE_DATA_BASE_URI } from '@hcworkspace/shared/estimating/estimates/tokens';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { Guid } from 'guid-typescript';
import { Observable } from 'rxjs';
import { FeatureFlags } from '../../../../shared-estimates-flags';
import { EstimatesConfig } from '../config/estimates.config';

@Injectable({
  providedIn: 'root',
})
export class EstimateDataService {
  private requestOptions = { headers: {} };
  private estimateDataV2 = 'v2/estimate';
  readonly defaultApplicationId = 'mep';
  protected readonly featureFlagsApi = inject(FeatureFlagsApi);

  constructor(
    @Inject(EstimatesConfig) private env: EstimatesConfig,
    @Inject(ESTIMATE_DATA_BASE_URI) public estimateDataURI,
    public httpClient: HttpClient
  ) {
    this.requestOptions = { headers: { 'X-Application': env.applicationId ?? this.defaultApplicationId } };
  }

  readonly bidBreakdownEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_BidBreakdown);

  getEstimates(): Observable<Estimate[]> {
    return this.httpClient.get<Estimate[]>(this.estimateDataURI + '/estimate/list', this.requestOptions);
  }

  getEstimate(id: string): Observable<Estimate> {
    return this.httpClient.get<Estimate>(this.estimateDataURI + `/estimate/${id}`, this.requestOptions);
  }

  /**
   * @returns a single estimate by id. The estimate may be associated with the current customer (based on
   * authorization claims), or any of the customers that the authorized users has a license to (based on
   * configured license features).
   */
  getEstimateForUsersCustomers(id: string) {
    let params = new HttpParams();
    this.env.licenseFeatures?.forEach((feature) => {
      params = params.set(`licenseTypeByCoreFeatures[${feature.coreFeature}]`, LicenseType[feature.licenseType]);
    });
    return this.httpClient.get<EstimateWithCustomerId>(this.estimateDataURI + `/estimate/getForUsersCustomers/${id}`, {
      params,
      ...this.requestOptions,
    });
  }

  createEstimate(estimate: Estimate): Observable<Estimate> {
    const { createdDate, estimatorName, ...createEstimateRequest } = estimate;

    return this.httpClient.post<Estimate>(
      `${this.estimateDataURI}/${this.estimateDataV2}`,
      createEstimateRequest,
      this.requestOptions
    );
  }

  deleteEstimate(estimateId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.estimateDataURI + '/estimate/' + estimateId, this.requestOptions);
  }

  deleteAllEstimatesForProject(projectId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.estimateDataURI + '/estimate/project/' + projectId);
  }

  updateEstimate(estimate: Estimate): Observable<Estimate> {
    return this.httpClient.put<Estimate>(this.estimateDataURI + '/estimate', estimate, this.requestOptions);
  }

  createEstimateByOrchestrator(
    estimate: Estimate,
    isNewProject: boolean,
    projectInfo: { projectId?: string; projectName?: string; trimbleConnectLicenseId?: string },
    templateEstimateId?: string,
    customerForestId?: string,
    transactionId?: string
  ): Observable<any> {
    const { createdDate, estimatorName, ...createEstimateRequest } = estimate;

    const request = {
      transactionId: transactionId,
      isNewProject: isNewProject,
      correlationId: Guid.create().toString(),
      templateEstimateId: templateEstimateId,
      newEstimate: createEstimateRequest,
      projectId: projectInfo.projectId,
      projectName: projectInfo.projectName,
      trimbleConnectLicenseId: projectInfo.trimbleConnectLicenseId,
      customerForestId: customerForestId,
      //TODO: To be removed with the 'TruEst_BidBreakdown' Feature Flag. Also remove from the Estimate Data service.
      options: {
        bidBreakdownsFeatureFlag: this.bidBreakdownEnabled(),
      },
    };

    return this.httpClient.post<any>(`${this.estimateDataURI}/estimateorchestrator/estimate`, request);
  }

  loadCustomerEstimates(): Observable<EstimateInfo[]> {
    return this.httpClient.get<EstimateInfo[]>(
      `${this.estimateDataURI}/estimateinfo/allEstimates`,
      this.requestOptions
    );
  }
}
