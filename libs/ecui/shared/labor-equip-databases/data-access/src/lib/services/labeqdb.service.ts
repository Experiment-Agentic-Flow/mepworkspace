import { Injectable, Inject } from '@angular/core';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqDbDto } from '../models/dto/labeqdbdto';
import { CrudService } from '@hcworkspace/ecui/twine-persist';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { CrudServiceStub } from 'libs/ecui/twine-persist/src/lib/CrudService';

// DEV: If you change any signature of the CRUD methods, please sync it up with LabEqDbServiceStub (in this file, after this class)
@Injectable({
  providedIn: 'root'
})
export class LabEqDbService extends CrudService {

  constructor(http: HttpClient, @Inject(LaborEquipDatabasesConfig) public env: LaborEquipDatabasesConfig) {
    //super(env.laborEquipDatabasesURI, 'labeqdb', http);
    super(env.laborEquipDatabasesURI, 'laborequipdb', http);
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

export class LabEqDbServiceStub extends CrudServiceStub {
  static provide() { return { provide: LabEqDbService, useFactory: () => new LabEqDbServiceStub() } }

  getAllLabEqDbs() { return of([]); }
  duplicateLabEqDb(id: string) { return of(undefined); }
  getExisitingLabEqDbData(newLabEqDbText: string, id?: string) { return of(undefined); } 
  hardDeleteLabEqDb(id: string) { return of(undefined) } 
}

export class MockLabEqDbDto {
  static getMockDbs(): LabEqDbDto[] {
    //TODO: replace these mock crews with real data when ready
    const dbs: LabEqDbDto[] = [];

    let db = new LabEqDbDto();
    db.id = "db1";
    db.name = "Databse 1";
    db.lastModified = new Date();
    dbs.push(db);

    db = new LabEqDbDto();
    db.id = "db2";
    db.name = "Database 2";
    db.lastModified = new Date();
    dbs.push(db);

    return dbs;
  }
}
