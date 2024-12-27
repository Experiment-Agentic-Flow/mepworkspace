import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  IndustryType,
  ListSearchRequest,
  Paginated,
  PresetList,
  Property,
  PurchaseList,
  SortOrder,
} from '@hcworkspace/sxmobile/projects/model';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { MOBILE_PROCUREMENT_BASE_URI } from '@hcworkspace/sxmobile/projects/tokens';
import { Observable } from 'rxjs';
import { FilterItemState } from "../../../../model/src/lib/models/filter-item-state.model";
import { FilterType } from "../../../../model/src/lib/enums/filter-type.enum";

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
    searchText: string,
    listId: string,
    pageNumber: number,
    pageSize: number,
    industryType: IndustryType,
    sortOrder: SortOrder,
    commodityFilters: string[],
    materialFilters: string[],
    sizeFilters: string[],
    manufacturerFilters: string[],
    filterState: FilterItemState[]
  ) {
    const paramsObj: any = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const searchParams = new URLSearchParams(paramsObj);

    const filters = [];
    if (commodityFilters?.length) {
      const index = filterState.findIndex(item => item.type === FilterType.Commodity);
      const shouldUpdate = filterState[index].shouldUpdate;
      if (!shouldUpdate) {
        filters.push({
          property: Property.C,
          values: commodityFilters,
        });
      }
    }
    if (materialFilters?.length) {
      const index = filterState.findIndex(item => item.type === FilterType.Material);
      const shouldUpdate = filterState[index].shouldUpdate;
      if (!shouldUpdate) {
        filters.push({
          property: Property.M,
          values: materialFilters,
        });
      }
    }
    if (sizeFilters?.length) {
      const index = filterState.findIndex(item => item.type === FilterType.Size);
      const shouldUpdate = filterState[index].shouldUpdate;
      if (!shouldUpdate) {
        filters.push({
          property: Property.S,
          values: sizeFilters,
        });
      }
    }
    if (manufacturerFilters?.length) {
      const index = filterState.findIndex(item => item.type === FilterType.Manufacturer);
      const shouldUpdate = filterState[index].shouldUpdate;
      if (!shouldUpdate) {
        filters.push({
          property: Property.MAN,
          values: manufacturerFilters,
        });
      }
    }

    const payload: ListSearchRequest = {
      industryType,
      searchText,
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
}
