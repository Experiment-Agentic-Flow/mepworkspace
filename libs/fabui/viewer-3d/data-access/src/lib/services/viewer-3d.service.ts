import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { API_SERVICE_BASE_URI } from '@hcworkspace/fabui/shared/data-access';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/model';
import { map, Observable } from 'rxjs';

//!MW! TODO: Move these interfaces to a shared location since they are duplicated in multiple places now (e.g. ProjectsService, Viewer3DService, etc.)...
interface SortField {
  field: string;
  direction: 'asc' | 'desc';
}
interface KeywordSearch {
  value: string;
  fields: string[];
}
interface FilterElement {
  field: string;
  operator: string;
  value: any;
}
interface FilterGroup {
  group: string;
  conditions: FilterElement[];
}
interface SearchCriteria {
  keyword?: KeywordSearch;
  filters?: FilterGroup;
}
interface PaginationCriteria {
  type: string;
  pageIndex?: number;
  pageSize?: number;
  totalItems?: number;
}
interface SearchPartsRequest {
  search?: SearchCriteria;
  pagination: PaginationCriteria;
  sort?: SortField[] | null;
}

@Injectable({ providedIn: 'root' })
export class Viewer3DService {
  private readonly API_SERVICE_BASE_URI = inject(API_SERVICE_BASE_URI);

  constructor(private httpClient: HttpClient) {}

  //!MW! Drop...
  // getBillOfMaterials(): Observable<BOMItem[]> {
  //   //!MW! TODO: Need to implement pagination or infinite scrolling
  //   const searchParams: SearchPartsRequest = {
  //     pagination: { type: 'offset', pageIndex: 0, pageSize: 500 },
  //   };
  //   return this.httpClient.post<any>(`${this.API_SERVICE_BASE_URI}/part/search`, searchParams).pipe(
  //     map((response) => {
  //       return response.data.map(
  //         (part: any) =>
  //           ({
  //             id: part.id,
  //             partId: part.partId,
  //             name: part.data.productName,
  //             category: part.data.category,
  //             quantity: 0, // Quantity is not returned by API, so default to 0
  //             length: part.data.length,
  //             totalWeight: part.data.weight,
  //             status: '', // Status is not returned by API, so default to ''
  //             size: part.data.size,
  //             weight: part.data.weight,
  //           }) as BOMItem
  //       );
  //     })
  //   );
  // }
}
