import { Injectable, Inject } from '@angular/core';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { KeyQuantityTypeDto } from '../models/dto/keyquantitytype';
import { CrudService } from '@hcworkspace/ecui/twine-persist';
import { CostLibraryConfig } from '@hcworkspace/ecui/cost-library/data-access';

// DEV: If you change any signature of the CRUD methods, please sync it up with KeyQuantityTypeServiceStub (in spec)
@Injectable({
  providedIn: 'root'
})
export class KeyQuantityTypeService extends CrudService {
  //keyQuantityTypes: Array<KeyQuantityTypeDto> = [];

  constructor(http: HttpClient, @Inject(CostLibraryConfig) public env: CostLibraryConfig) {
    super(env.costLibraryURI, 'keyquantitytypes', http);
  }

  getAllKeyQuantityTypes(): Observable<KeyQuantityTypeDto[]> {
    return this.get<KeyQuantityTypeDto[]>();
  }


  //Hard delete current CT when reverting existing CT
  hardDeleteKeyQuantityType(id: string): Observable<KeyQuantityTypeDto> {
    const requestTarget = `${id}/hard`;
    return this.deleteRequest(requestTarget);
  }
}
