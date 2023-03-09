import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { BaseRateColumn, LabEqRateTableDto, UserRateColumn } from '../models/dto/labeqratetabledto';
import { LabEqRateTableMemberDto } from '../models/dto/labeqratetablememberdto';

@Injectable({
  providedIn: 'root'
})
export class RateTableService {
  private requestOptions = { headers: {} };
  private baseUrl = this.config.laborEquipDatabasesURI + '/ratetable';

  constructor(private httpClient: HttpClient, private config: LaborEquipDatabasesConfig) { }

  getAllRateTables(): Observable<LabEqRateTableDto[]> {
    return this.httpClient.get<LabEqRateTableDto[]>(this.baseUrl);
  }

  getAllRateTableMembers(): Observable<LabEqRateTableMemberDto[]> {
    return this.httpClient.get<LabEqRateTableMemberDto[]>(this.baseUrl + "/rateTableMember");
    //return of([]);
  }

  getDbRateTables(databaseId: string): Observable<LabEqRateTableDto[]> {
    return this.httpClient.get<LabEqRateTableDto[]>(this.baseUrl + '/getByDbId/' + databaseId);
  }

  createRateTable(ratetable: LabEqRateTableDto): Observable<LabEqRateTableDto> {
    return this.httpClient.post<LabEqRateTableDto>(this.baseUrl, ratetable);
  }

  updateRateTable<LabEqRateTableDto>(ratetable: LabEqRateTableDto): Observable<LabEqRateTableDto> {
    return this.httpClient
      .put<LabEqRateTableDto>(this.baseUrl, ratetable);
  }

  deleteRateTable(ratetableId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.baseUrl + '/' + ratetableId, this.requestOptions);
  }

  //RateTable members
  getRateTableMemberById(ratetableMemberId: string): Observable<LabEqRateTableMemberDto[]> {
    return this.httpClient.get<LabEqRateTableMemberDto[]>(this.baseUrl + '/getByDbId/' + ratetableMemberId);
  }

  getRateTableMembersByTableId(ratetableId: string): Observable<LabEqRateTableMemberDto[]> {
    return this.httpClient.get<LabEqRateTableMemberDto[]>(this.baseUrl + '/rateTableMember/getByTableId/' + ratetableId);
  }

  createRateTableMember(ratetableMember: LabEqRateTableMemberDto): Observable<LabEqRateTableMemberDto> {
    return this.httpClient.post<LabEqRateTableMemberDto>(this.baseUrl+ '/rateTableMember/', ratetableMember);
  }

  updateRateTableMember<LabEqRateTableMemberDto>(ratetableMember: LabEqRateTableMemberDto[]): Observable<LabEqRateTableMemberDto[]> {
    return this.httpClient.put<LabEqRateTableMemberDto[]>(this.baseUrl+ '/rateTableMember/', ratetableMember);
  }

  deleteRateTableMembers(ratetableIds: string[]): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.baseUrl+ '/batchDelete/' + ratetableIds);
  }

  addBaseRate(rateTableId: string, baseRateColumn: BaseRateColumn): Observable<LabEqRateTableDto> {
    return this.httpClient.post<LabEqRateTableDto>(this.baseUrl + '/AddBaseRate/' + rateTableId, baseRateColumn);
  }

  removeBaseRate(rateTableId: string, baseRateColumn: BaseRateColumn): Observable<LabEqRateTableDto> {
    return this.httpClient.post<LabEqRateTableDto>(this.baseUrl + '/RemoveBaseRate/' + rateTableId, baseRateColumn);
  }

  addUserRate(rateTableId: string, userRateColumn: UserRateColumn): Observable<LabEqRateTableDto> {
    return this.httpClient.post<LabEqRateTableDto>(this.baseUrl + '/AddUserRate/' + rateTableId, userRateColumn);
  }

  removeUserRate(rateTableId: string, userRateColumn: UserRateColumn): Observable<LabEqRateTableDto> {
    return this.httpClient.post<LabEqRateTableDto>(this.baseUrl + '/RemoveUserRate/' + rateTableId, userRateColumn);
  }
}

export class RateTableServiceStub {
  static provide() { return { provide: RateTableService, useFactory: () => new RateTableServiceStub() } }

  getAllRateTables() { return of([]) }
  getAllRateTableMembers() { return of([]) }
}
