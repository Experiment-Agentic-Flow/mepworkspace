import { Injectable, Inject } from '@angular/core';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { CrudService } from '@hcworkspace/ecui/twine-persist';
import { LaborEquipTradesConfig } from '../config/labor-equip-trades.config';
import { CrudServiceStub } from "libs/ecui/twine-persist/src/lib/CrudService";

// DEV: If you change any signature of the CRUD methods, please sync it up with LabEqTradeServiceStub (in this file, after this class)
@Injectable({
  providedIn: 'root'
})
export class LabEqTradeService extends CrudService {
  LabEqTradess: Array<LabEqTradeDto> = [];

  constructor(http: HttpClient, @Inject(LaborEquipTradesConfig) public env: LaborEquipTradesConfig) {
    super(env.laborEquipTradesURI, "trade", http);
  }

  getAllLabEqTrades(databaseId: string): Observable<LabEqTradeDto[]> {
    return of(MockLabEqTradeDto.getMockTrades().filter(item => item.databaseId === databaseId));    
    const requestTarget = "getByDbId/" + databaseId;
    return this.getRequest<LabEqTradeDto[]>(requestTarget);
  }

  //Duplicate
  duplicateLabEqTrade(id: string): Observable<LabEqTradeDto> {
    const requestTarget = `${id}/duplicate`;
    return this.postRequest<LabEqTradeDto>(requestTarget, undefined);
  }

  //Revert existing Trade when in use
  getExisitingLabEqTradeData(newLabEqTradeText: string, id?: string): Observable<LabEqTradeDto> {
    //checking not equal null default it will check undefined also
    if (id) {
      return this.getRequest(`ValidateLabEqTradeChange/${newLabEqTradeText}/${id}`);
    } else {
      return this.getRequest(`ValidateLabEqTradeChange/${newLabEqTradeText}`);
    }
  }

  //Hard delete current recode when reverting existing record
  hardDeleteLabEqTrade(id: string): Observable<LabEqTradeDto> {
    const requestTarget = `${id}/hard`;
    return this.deleteRequest(requestTarget);
  }
}

export class LabEqTradeServiceStub extends CrudServiceStub {
  static provide() { return { provide: LabEqTradeService, useFactory: () => new LabEqTradeServiceStub() } }

  getAllLabEqTrades() { return of([]); }
  duplicateLabEqTrade(id: string) { return of(undefined); }
  getExisitingLabEqTradeData(labEqTradeText: string, id?: string) { return of(undefined); } 
  hardDeleteLabEqTrade(id: string) { return of(undefined) } 
}

export class MockLabEqTradeDto {
  static getMockTrades(): LabEqTradeDto[] {
    //TODO: replace these mock trades with real data when ready
    const trades: LabEqTradeDto[] = [];
    let trade: LabEqTradeDto;

    trade = new LabEqTradeDto();
    trade.id = "t0";
    trade.databaseId = "db1";
    trade.code = "SSWK";
    trade.name = "Structural Steel Workers";
    trade.lastModified = new Date();
    trades.push(trade);    

    trade = new LabEqTradeDto();
    trade.id = "t1";
    trade.databaseId = "db1";
    trade.code = "CARP";
    trade.name = "Carpenter";
    trade.lastModified = new Date();
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t2";
    trade.databaseId = "db1";
    trade.code = "ELEC";
    trade.name = "Electrician";
    trade.lastModified = new Date();
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t3";
    trade.databaseId = "db1";
    trade.code = "CLAB";
    trade.name = "Common Laborer";
    trade.lastModified = new Date();
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t4";
    trade.databaseId = "db1";
    trade.code = "GLAZ";
    trade.name = "Glazier";
    trade.lastModified = new Date();
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t5";
    trade.databaseId = "db1";
    trade.code = "CEFI";
    trade.name = "Cement Finishers";
    trade.lastModified = new Date();
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t6";
    trade.databaseId = "db1";
    trade.code = "ROOF";
    trade.name = "Roofer";
    trade.lastModified = new Date();
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t7";
    trade.databaseId = "db1";
    trade.code = "MNGR";
    trade.name = "Manager";
    trade.lastModified = new Date();
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t8";
    trade.databaseId = "db1";
    trade.code = "FORM";
    trade.name = "Foreman";
    trade.lastModified = new Date();
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t9";
    trade.databaseId = "db1";
    trade.code = "ENGR";
    trade.name = "Engineer";
    trade.lastModified = new Date();
    trades.push(trade);

    trade = new LabEqTradeDto();
    trade.id = "t10";
    trade.databaseId = "db1";
    trade.code = "ELEV";
    trade.name = "Elevator Installer";
    trade.lastModified = new Date();
    trades.push(trade);

    return trades.sort((a,b) => a.code < b.code ? -1 : (a.code > b.code ? 1: 0));
  }
}
