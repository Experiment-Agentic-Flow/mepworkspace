import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Estimate, EstimateInfo, EstimateWithCustomerId } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { Observable, of } from 'rxjs';
import { EstimatesConfig } from '../config/estimates.config';
import { Guid } from 'guid-typescript';
import { COPYJOB_ORCHESTRATOR_URI_BASE, ESTIMATE_DATA_BASE_URI } from '@hcworkspace/shared/estimating/estimates/tokens';
import { EstimateToCreate } from '@hcworkspace/hcui/estimates/model';

@Injectable({
  providedIn: 'root',
})
export class EstimateDataService {
  private requestOptions = { headers: {} };
  private estimateDataV2 = 'v2/estimate';
  readonly defaultApplicationId = 'mep';

  constructor(
    @Inject(EstimatesConfig) private env: EstimatesConfig,
    @Inject(ESTIMATE_DATA_BASE_URI) private estimateDataURI,
    @Inject(COPYJOB_ORCHESTRATOR_URI_BASE) private copyjobURI,
    private httpClient: HttpClient
  ) {
    this.requestOptions = { headers: { 'X-Application': env.applicationId ?? this.defaultApplicationId } };
  }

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
    return this.httpClient.post<Estimate>(
      `${this.estimateDataURI}/${this.estimateDataV2}`,
      estimate,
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

  createEstimateSaga(
    estimate: Estimate,
    isNewProject: boolean,
    projectInfo: { projectId?: string; projectName?: string; trimbleConnectLicenseId?: string },
    templateEstimateId?: string,
    customerForestId?: string,
    transactionId?: string
  ): Observable<any> {
    const request = {
      transactionId: transactionId,
      isNewProject: isNewProject,
      correlationId: Guid.create().toString(),
      templateEstimateId: templateEstimateId,
      newEstimate: estimate,
      projectId: projectInfo.projectId,
      projectName: projectInfo.projectName,
      trimbleConnectLicenseId: projectInfo.trimbleConnectLicenseId,
      customerForestId: customerForestId,
    };

    return this.httpClient.post<any>(`${this.copyjobURI}/copyjob/estimate`, request);
  }

  createEstimateByOrchestrator(
    estimate: Estimate,
    isNewProject: boolean,
    projectInfo: { projectId?: string; projectName?: string; trimbleConnectLicenseId?: string },
    templateEstimateId?: string,
    customerForestId?: string,
    transactionId?: string
  ): Observable<any> {
    const request = {
      transactionId: transactionId,
      isNewProject: isNewProject,
      correlationId: Guid.create().toString(),
      templateEstimateId: templateEstimateId,
      newEstimate: estimate,
      projectId: projectInfo.projectId,
      projectName: projectInfo.projectName,
      trimbleConnectLicenseId: projectInfo.trimbleConnectLicenseId,
      customerForestId: customerForestId,
    };

    return this.httpClient.post<any>(`${this.estimateDataURI}/estimateorchestrator/estimate`, request);
  }

  loadCustomerEstimates(): Observable<EstimateInfo[]> {
    return this.httpClient.get<EstimateInfo[]>(
      `${this.estimateDataURI}/estimateinfo/allEstimates`,
      this.requestOptions
    );
  }

  copyEstimate(estimateToCreate: EstimateToCreate): Observable<void> {
    const estimate = estimateToCreate.estimateViewModel;
    const customerForestId = estimateToCreate.customerForest;

    const request = {
      transactionId: estimateToCreate.transactionId,
      isNewProject: estimateToCreate.generateNewProject,
      correlationId: Guid.create().toString(),
      templateEstimateId: estimate.id,
      newEstimate: { name: estimate.name, industry: estimate.industry, region: estimate.region } as Estimate,
      customerForestId: customerForestId,
      options: {
        withTakeoffs: true,
      },
    };

    return this.httpClient.post<void>(`${this.estimateDataURI}/estimateorchestrator/copy`, request);
  }
}
