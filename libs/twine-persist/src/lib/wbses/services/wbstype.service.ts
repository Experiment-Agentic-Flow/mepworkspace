import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from '../../CrudService';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';
import { TwinePersistConfig } from '@hcworkspace/twine-persist';
import { WbsTypeDto } from 'libs/twine-persist/src/lib/wbses/models/dto/wbstype';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WbsTypeService extends CrudService {
  constructor(http: HttpClient, @Inject(TwinePersistConfigService) public env: TwinePersistConfig) {
    // It's defined in twineui\src\assets\environment.*.js, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // wbstypes is from the prefix of controller name, WbsTypesController
    super(env.wbsURI, 'wbstypes', http);
  }

  // Somehow, SystemwbsesEffects doesn't like get<T>
  getWbsTypes(): Observable<WbsTypeDto[]> {
    return this.get<WbsTypeDto[]>();
  }

  // Add Hierarchy
  addHierarchy(wbsType: WbsTypeDto[]): Observable<WbsTypeDto[]> {
    return this.postRequest<WbsTypeDto[]>('addhierarchy', wbsType);
  }

  getWbsTypesByRootWorkBreakDownTypeId(rootWorkBreakDownTypeId: string): Observable<WbsTypeDto[]> {
    return this.getRequest(`${rootWorkBreakDownTypeId}/hierarchy`);
  }
}
