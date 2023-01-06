import { Injectable, Inject } from '@angular/core';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqTradeDto, MockLabEqTradeDto } from '../models/dto/labeqtradedto';
import { CrudService } from '@hcworkspace/ecui/twine-persist';
import { LaborEquipDatabasesConfig } from '../config/labor-equip-databases.config';
import { CrudServiceStub } from "libs/ecui/twine-persist/src/lib/CrudService";

// DEV: If you change any signature of the CRUD methods, please sync it up with LabEqTradeServiceStub (in this file, after this class)
@Injectable({
  providedIn: 'root'
})
export class LabEqTradeService {
  LabEqTradess: Array<LabEqTradeDto> = [];
  private requestOptions = { headers: {} };
  private baseUrl = this.config.laborEquipDatabasesURI + '/trade';

  constructor(private httpClient: HttpClient, private config: LaborEquipDatabasesConfig) {
  }

  getDbTrades(databaseId: string): Observable<LabEqTradeDto[]> {
    return this.httpClient.get<LabEqTradeDto[]>(this.baseUrl + '/getByDbId/' + databaseId);
  }
  createTrade(trade: LabEqTradeDto): Observable<LabEqTradeDto> {
    return this.httpClient.post<LabEqTradeDto>(this.baseUrl, trade);
  }
  updateTrade<LabEqTradeDto>(trade: LabEqTradeDto): Observable<LabEqTradeDto> {
    return this.httpClient
      .put<LabEqTradeDto>(this.baseUrl, trade);
  }

  deleteTrade(tradeId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.baseUrl + '/' + tradeId, this.requestOptions);
  }

  //Duplicate
  duplicateLabEqTrade(id: string): Observable<LabEqTradeDto> {
    const requestTarget = `${id}/duplicate`;
    return this.httpClient.post<LabEqTradeDto>(this.baseUrl + '/' + requestTarget, undefined);
  }

  //Revert existing Trade when in use
  getExisitingLabEqTradeData(newLabEqTradeText: string, id?: string): Observable<LabEqTradeDto> {
    //checking not equal null default it will check undefined also
    if (id) {
      return this.httpClient.get<LabEqTradeDto>(this.baseUrl + `/ValidateLabEqTradeChange/${newLabEqTradeText}/${id}`);
    } else {
      return this.httpClient.get<LabEqTradeDto>(this.baseUrl + `/ValidateLabEqTradeChange/${newLabEqTradeText}`);
    }
  }

  //Hard delete current recode when reverting existing record
  hardDeleteLabEqTrade(id: string): Observable<LabEqTradeDto> {
    const requestTarget = `${id}/hard`;
    return this.httpClient.delete<LabEqTradeDto>(this.baseUrl + '/' + requestTarget);
  }
}

export class LabEqTradeServiceStub extends CrudServiceStub {
  static provide() { return { provide: LabEqTradeService, useFactory: () => new LabEqTradeServiceStub() } }

  getAllLabEqTrades() { return of([]); }
  duplicateLabEqTrade(id: string) { return of(undefined); }
  getExisitingLabEqTradeData(labEqTradeText: string, id?: string) { return of(undefined); } 
  hardDeleteLabEqTrade(id: string) { return of(undefined) } 
}