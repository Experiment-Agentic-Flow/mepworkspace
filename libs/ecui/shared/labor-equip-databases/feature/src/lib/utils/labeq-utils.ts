import { Injectable } from "@angular/core";
import { forkJoin, Observable, of } from "rxjs";
import { LabEqCrewDto, LabEqDbDto, LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto, LabEqTradeService } from "../../../../data-access/src";
import { CrewService } from "../../../../data-access/src/lib/services/crew.service";
import { DatabaseService } from "../../../../data-access/src/lib/services/databases.service";
import { RateTableService } from "../../../../data-access/src/lib/services/ratetable.service";


// import { private labEqDatabaseService:  DatabaseService

@Injectable({
  providedIn: 'root',
})
export class LabEqDataLoader {
  constructor (
    private labEqDatabaseService: DatabaseService,
    private labEqTradeService: LabEqTradeService,
    private labEqCrewService: CrewService,
    private labEqRateTableService: RateTableService) {
  } 

  loadAll(): Observable<LabEqAllData> {
    const databases = this.labEqDatabaseService.getRateTableDbs();
    const trades = this.labEqTradeService.getAllTrades();
    const crews = this.labEqCrewService.getAllCrews();
    const rateTables = this.labEqRateTableService.getAllRateTables();
    const rateTableMembers = this.labEqRateTableService.getAllRateTableMembers();

    return forkJoin({ 
      databases: databases,
      trades: trades,
      crews: crews,
      rateTables: rateTables,
      rateTableMembers: rateTableMembers
    });
  }

  loadAllNoRateTableMembers(): Observable<LabEqAllData> {
    const databases = this.labEqDatabaseService.getRateTableDbs();
    const trades = this.labEqTradeService.getAllTrades();
    const crews = this.labEqCrewService.getAllCrews();
    const rateTables = this.labEqRateTableService.getAllRateTables();
    const rateTableMembers = of([]);

    return forkJoin({ 
      databases: databases,
      trades: trades,
      crews: crews,
      rateTables: rateTables,
      rateTableMembers: rateTableMembers
    });
  }

}

export interface LabEqAllData {
  databases: LabEqDbDto[];
  trades: LabEqTradeDto[];
  crews: LabEqCrewDto[];
  rateTables: LabEqRateTableDto[];
  rateTableMembers: LabEqRateTableMemberDto[];
}
