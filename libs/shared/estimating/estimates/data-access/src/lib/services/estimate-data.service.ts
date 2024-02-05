import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Estimate, EstimateInfo, EstimateWithCustomerId, EstimateStatus } from '@hcworkspace/shared/estimating/estimates/model';
import { LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { Observable, of } from 'rxjs';
import { EstimatesConfig } from '../config/estimates.config';
import { Guid } from 'guid-typescript';
import { COPYJOB_ORCHESTRATOR_URI_BASE } from '@hcworkspace/shared/estimating/estimates/tokens';

@Injectable({
  providedIn: 'root',
})
export class EstimateDataService {
  private requestOptions = { headers: {} };
  readonly defaultApplicationId = 'mep';

  constructor(
    @Inject(EstimatesConfig) private env: EstimatesConfig,
    @Inject(COPYJOB_ORCHESTRATOR_URI_BASE) private copyjobURI,
    private httpClient: HttpClient) {
    this.requestOptions = { headers: { 'X-Application': env.applicationId ?? this.defaultApplicationId } };
  }

  getEstimates(): Observable<Estimate[]> {
    return this.httpClient.get<Estimate[]>(this.env.estimateDataURI + '/list', this.requestOptions);
  }

  getEstimatesByProjectId(projectId: string): Observable<Estimate[]> {
    return this.httpClient.get<Estimate[]>(this.env.estimateDataURIV2 + '/list/' + projectId, this.requestOptions);
  }

  checkEstimatesWithoutAProject(): Observable<boolean> {
    return this.httpClient.get<boolean>(this.env.estimateDataURIV2 + '/noProject', this.requestOptions);
  }

  getEstimate(id: string): Observable<Estimate> {
    return this.httpClient.get<Estimate>(this.env.estimateDataURI + `/${id}`, this.requestOptions);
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
    return this.httpClient.get<EstimateWithCustomerId>(this.env.estimateDataURI + `/getForUsersCustomers/${id}`, {
      params,
      ...this.requestOptions,
    });
  }

  createEstimate(estimate: Estimate): Observable<Estimate> {
    return this.httpClient.post<Estimate>(this.env.estimateDataURIV2, estimate, this.requestOptions);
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

  duplicateEstimate(
    estimateIdToCopyFrom: string,
    estimate: Estimate,
    isNewProject: boolean,
    projectInfo: { projectId?: string; projectName?: string; trimbleConnectLicenseId?: string }
  ): Observable<any> {
    const request = {
      createNewProject: isNewProject,
      correlationId: Guid.create().toString(),
      estimateId: estimateIdToCopyFrom,
      newEstimate: estimate,
      projectId: projectInfo.projectId,
      projectName: projectInfo.projectName,
      trimbleConnectLicenseId: projectInfo.trimbleConnectLicenseId,
    };

    return this.httpClient.post<any>(`${this.copyjobURI}/copyjob/duplicate`, request);
  }

  loadCustomerEstimates(allUserProjects: string[]): Observable<EstimateInfo[]> {
   const estimates = [
      {
        id: 'a',
        name: 'estimate 1',
        projectName: 'project 1',
        projectId: '231231',
        estimatorName: 'test 1',
        dueDate: '01/03/2021',
        createdDate:  '02/03/2021',
        status:'Draft',
      },
      {
        id: 'ab',
        name: 'estimate 2',
        projectName: 'project 2',
        projectId: '231231',
        estimatorName: 'test 2',
        dueDate: new Date(),
        createdDate:  new Date(),
        status:'Draft',
      },
      {
        id: 'abc',
        name: 'estimate 3',
        projectName: 'project 3',
        projectId: '231231',
        estimatorName: 'test 3',
        dueDate: new Date(),
        createdDate:  '01/03/2021',
        status:'Draft',
      },
      {
        id: '1',
        name: 'estimate mock',
        projectName: 'project 3',
        projectId: '231231',
        estimatorName: 'test 3',
        dueDate: new Date(),
        createdDate:  '01/03/2021',
        status:'Draft',
      },
      {
        id: '2',
        name: 'new name',
        projectName: 'project 3',
        projectId: '231231',
        estimatorName: 'test 3',
        dueDate: '01/03/2026',
        createdDate:  '03/03/2021',
        status:'Draft',
      },
      {
        id: '3',
        name: 'something',
        projectName: 'project 3',
        projectId: '231231',
        estimatorName: 'test 3',
        dueDate: new Date(),
        createdDate: '04/03/2021',
        status:'Draft',
      },
    ];

    return of(estimates as EstimateInfo[]);
  }
}
