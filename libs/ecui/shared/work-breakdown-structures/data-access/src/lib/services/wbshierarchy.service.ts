import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { WorkBreakdownStructuresConfig } from '../config/work-breakdown-structures.config';
import { Observable } from 'rxjs';
import { CrudService } from '@hcworkspace/ecui/utils-common';
import { WbsHierarchyDto } from '../models/dto/wbshierarchy';

// DEV: If you change any signature of the CRUD methods, please sync it up with WbsTypeServiceStub (in spec)
@Injectable({
  providedIn: 'root'
})
export class WbsHierarchyService extends CrudService {
  constructor(
    http: HttpClient,
    @Inject(WorkBreakdownStructuresConfig) public env: WorkBreakdownStructuresConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // wbstypes is from the prefix of controller name, WbsTypesController
    super(env.wbsURI, 'wbshierarchies', http);
  }

  batchAddHierarchies(wbsHierarchies: WbsHierarchyDto[]): Observable<WbsHierarchyDto[]> {
    return this.postRequest<WbsHierarchyDto[]>('batchaddhierarchies', wbsHierarchies);
  }
}