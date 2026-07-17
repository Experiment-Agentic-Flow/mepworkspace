import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { WorkBreakdownStructuresConfig } from '../config/work-breakdown-structures.config';
import { WbsTypeDto } from '../models/dto/wbstype';
import { Observable } from 'rxjs';
import { CrudService } from '@hcworkspace/ecui/utils-common';

// DEV: If you change any signature of the CRUD methods, please sync it up with WbsTypeServiceStub (in spec)
@Injectable({
  providedIn: 'root',
})
export class WbsTypeService extends CrudService {
  constructor(
    http: HttpClient,
    @Inject(WorkBreakdownStructuresConfig) public env: WorkBreakdownStructuresConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // wbstypes is from the prefix of controller name, WbsTypesController
    super(env.wbsURI, 'wbstypes', http);
  }

  // Somehow, SystemwbsesEffects doesn't like get<T>
  getWbsTypes(): Observable<WbsTypeDto[]> {
    return this.get<WbsTypeDto[]>();
  }

  addHierarchy(wbsType: WbsTypeDto[]): Observable<WbsTypeDto[]> {
    return this.postRequest<WbsTypeDto[]>('addhierarchy', wbsType);
  }

  getWbsTypesByRootWorkBreakDownTypeId(rootWorkBreakDownTypeId: string): Observable<WbsTypeDto[]> {
    return this.getRequest(`${rootWorkBreakDownTypeId}/hierarchy`);
  }

  importItems(rootWorkBreakDownTypeId: string, formData: FormData): Observable<boolean> {
    return this.postForm<boolean>(`${rootWorkBreakDownTypeId}/import`, formData);
  }
}
