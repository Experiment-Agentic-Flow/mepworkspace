import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Paginated, RequisitionDetails, RequisitionStatuses } from '@hcworkspace/sxmobile/requisitions/model';
import { CreateRequisitionRequest } from '@hcworkspace/sxmobile/shared/model';
import { MOBILE_PROCUREMENT_BASE_URI } from '@hcworkspace/sxmobile/requisitions/tokens';

@Injectable({
  providedIn: 'root',
})
export class SxmobileRequisitionsService {
  constructor(
    @Inject(MOBILE_PROCUREMENT_BASE_URI) private readonly baseUri: string,
    private readonly httpClient: HttpClient
  ) {}

  submitRequisition(body: CreateRequisitionRequest) {
    return this.httpClient.post(`${this.baseUri}/requisitions`, body, { observe: 'response' });
  }

  getRequisitions(
    pageNumber: number,
    pageSize: number,
    status: RequisitionStatuses,
    projectId?: string
  ): Observable<HttpResponse<Paginated<RequisitionDetails>>> {
    const paramsObj: Record<string, string> = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };

    if (status !== RequisitionStatuses.All) {
      paramsObj['status'] = status;
    }

    if (projectId) {
      paramsObj['projectId'] = projectId;
    }

    const searchParams = new URLSearchParams(paramsObj);

    return this.httpClient.get<Paginated<RequisitionDetails>>(
      `${this.baseUri}/requisitions?${searchParams.toString()}`,
      {
        observe: 'response',
      }
    );
  }

  getRequisitionById(id: string): Observable<HttpResponse<RequisitionDetails>> {
    return this.httpClient.get<RequisitionDetails>(`${this.baseUri}/requisitions/${id}`, {
      observe: 'response',
    });
  }
}
