import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { KeyQuantityTypeDto } from '../models/dto/keyquantitytype';
import { CrudService } from '@hcworkspace/ecui/utils-common';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';

// DEV: If you change any signature of the CRUD methods, please sync it up with KeyQuantityTypeServiceStub (in spec)
@Injectable({
  providedIn: 'root',
})
export class KeyQuantityTypeService extends CrudService {
  constructor(
    http: HttpClient,
    @Inject(CostLibraryConfig) public env: CostLibraryConfig
  ) {
    super(env.costLibraryURI, 'keyquantitytypes', http);
  }

  getAllKeyQuantityTypes(): Observable<KeyQuantityTypeDto[]> {
    return this.get<KeyQuantityTypeDto[]>();
  }

  //Hard delete current KQT when reverting existing KQT
  hardDeleteKeyQuantityType(id: string): Observable<KeyQuantityTypeDto> {
    const requestTarget = `${id}/hard`;
    return this.deleteRequest(requestTarget);
  }
}
