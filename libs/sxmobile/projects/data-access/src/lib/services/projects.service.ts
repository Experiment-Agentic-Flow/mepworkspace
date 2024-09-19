import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  IndustryType,
  ListSearchRequest,
  Paginated,
  PresetList,
  ProcurementProject,
  Property,
  PurchaseList,
} from '@hcworkspace/sxmobile/projects/model';
import { MOBILE_PROCUREMENT_BASE_URI } from '@hcworkspace/sxmobile/projects/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SxmobileProjectsService {
  constructor(
    @Inject(MOBILE_PROCUREMENT_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}

  getProjects(pageNumber: number, pageSize: number): Observable<HttpResponse<Paginated<ProcurementProject>>> {
    const paramsObj: any = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const searchParams = new URLSearchParams(paramsObj);

    return this.httpClient.get<Paginated<ProcurementProject>>(`${this.baseUri}/projects?${searchParams.toString()}`, {
      observe: 'response',
    });
  }

  getPresetLists(pageNumber: number, pageSize: number): Observable<HttpResponse<Paginated<PresetList>>> {
    const paramsObj: any = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const searchParams = new URLSearchParams(paramsObj);

    return this.httpClient.get<Paginated<PresetList>>(`${this.baseUri}/presetlists?${searchParams.toString()}`, {
      observe: 'response',
    });
  }

  getPurchaseLists(pageNumber: number, pageSize: number): Observable<HttpResponse<Paginated<PurchaseList>>> {
    const paramsObj: any = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const searchParams = new URLSearchParams(paramsObj);

    return this.httpClient.get<Paginated<PurchaseList>>(`${this.baseUri}/purchaselists?${searchParams.toString()}`, {
      observe: 'response',
    });
  }

  getProducts(searchQuery: string, listId: string, pageNumber: number, pageSize: number, industryType: IndustryType) {
    const paramsObj: any = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const searchParams = new URLSearchParams(paramsObj);

    const filters = [];
    if (searchQuery) {
      filters.push({
        property: Property.D,
        values: [searchQuery],
      });
    }

    const payload: ListSearchRequest = {
      industryType,
      filters,
      returnFacets: true,
    };

    return this.httpClient.post(`${this.baseUri}/lists/${listId}/searches?${searchParams.toString()}`, payload, {
      observe: 'response',
    });
  }

  getProjectById(projectId: string): Observable<HttpResponse<ProcurementProject>> {
    return this.httpClient.get<ProcurementProject>(`${this.baseUri}/projects/${projectId}`, {
      observe: 'response',
    });
  }
}
