import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { WorkBreakdownStructuresConfig } from '../config/work-breakdown-structures.config';
import { Observable } from 'rxjs';
import { WbsHierarchyDto } from '../models/dto/wbshierarchy';

@Injectable({
  providedIn: 'root',
})
export class WbsHierarchyService {
  constructor(
    public httpClient: HttpClient,
    @Inject(WorkBreakdownStructuresConfig) public env: WorkBreakdownStructuresConfig
  ) {}

  batchAddHierarchies(wbsHierarchies: WbsHierarchyDto[]): Observable<WbsHierarchyDto[]> {
    return this.httpClient.post<WbsHierarchyDto[]>(this.env.wbsURI + '/wbshierarchies/batchadd', wbsHierarchies);
  }
}
