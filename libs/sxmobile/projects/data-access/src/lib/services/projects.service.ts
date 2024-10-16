import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  CreateRequisitionRequest,
  IndustryType,
  ListSearchRequest,
  Paginated,
  PresetList,
  ProcurementProject,
  Property,
  PurchaseList,
  RequisitionDetails,
  RequisitionStatuses,
  SortOrder,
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

  getProducts(
    searchQuery: string,
    listId: string,
    pageNumber: number,
    pageSize: number,
    industryType: IndustryType,
    sortOrder: SortOrder,
    commodityFilters: string[],
    materialFilters: string[],
    sizeFilters: string[]
  ) {
    const paramsObj: any = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const searchParams = new URLSearchParams(paramsObj);

    const filters = [];
    if (searchQuery) {
      filters.push({
        property: Property.D,
        values: [searchQuery],
      });
    }
    if (commodityFilters?.length) {
      filters.push({
        property: Property.C,
        values: commodityFilters,
      });
    }
    if (materialFilters?.length) {
      filters.push({
        property: Property.M,
        values: materialFilters,
      });
    }
    if (sizeFilters?.length) {
      filters.push({
        property: Property.S,
        values: sizeFilters,
      });
    }

    const payload: ListSearchRequest = {
      industryType,
      filters,
      sortOrder,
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

  submitRequisition(body: CreateRequisitionRequest) {
    return this.httpClient.post(`${this.baseUri}/requisitions`, body, { observe: 'response' });
  }

  getRequisitions(
    pageNumber: number,
    pageSize: number,
    status: RequisitionStatuses
  ): Observable<HttpResponse<Paginated<RequisitionDetails>>> {
    const paramsObj: any = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString(), status };
    const searchParams = new URLSearchParams(paramsObj);

    return this.httpClient.get<Paginated<RequisitionDetails>>(
      `${this.baseUri}/requisitions?${searchParams.toString()}`,
      {
        observe: 'response',
      }
    );
  }
}
