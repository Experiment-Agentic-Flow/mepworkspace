import { Injectable, Inject } from '@angular/core';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqDbDto, MockLabEqDbDto } from '../models/dto/labeqdbdto';
import { CrudService } from '@hcworkspace/ecui/twine-persist';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { FieldUtils } from "@hcworkspace/ecui/utils-common";

// DEV: If you change any signature of the CRUD methods, please sync it up with LabEqDbServiceStub (in spec)
@Injectable({
  providedIn: 'root'
})
export class LabEqDbService extends CrudService {

  constructor(http: HttpClient, @Inject(LaborEquipDatabasesConfig) public env: LaborEquipDatabasesConfig) {
    super(env.laborEquipDatabasesURI, 'labeqdb', http);
  }

  getAllLabEqDbs(): Observable<LabEqDbDto[]> {
    return this.get<LabEqDbDto[]>();
  }

  //Duplicate
  duplicateLabEqDb(id: string): Observable<LabEqDbDto> {
    const requestTarget = `${id}/duplicate`;
    return this.postRequest<LabEqDbDto>(requestTarget, undefined);
  }

  //Revert existing Database when in use
  getExisitingLabEqDbData(newLabEqDbText: string, id?: string): Observable<LabEqDbDto> {
    //checking not equal null default it will check undefined also
    if (id) {
      return this.getRequest(`ValidateLabEqDbChange/${newLabEqDbText}/${id}`);
    } else {
      return this.getRequest(`ValidateLabEqDbChange/${newLabEqDbText}`);
    }
  }

  //Hard delete current CT when reverting existing CT
  hardDeleteLabEqDb(id: string): Observable<LabEqDbDto> {
    const requestTarget = `${id}/hard`;
    return this.deleteRequest(requestTarget);
  }
}
