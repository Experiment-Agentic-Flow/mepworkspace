import { Injectable, Inject } from '@angular/core';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqTradeDto, MockLabEqTradeDto } from '../models/dto/labeqtradedto';
import { CrudService } from '@hcworkspace/ecui/twine-persist';
import { LaborEquipTradesConfig } from '../config/labor-equip-trades.config';
import { FieldUtils } from "@hcworkspace/ecui/utils-common";

// DEV: If you change any signature of the CRUD methods, please sync it up with LabEqTradeServiceStub (in spec)
@Injectable({
  providedIn: 'root'
})
export class LabEqTradesService extends CrudService {
  LabEqTradess: Array<LabEqTradeDto> = [];

  constructor(http: HttpClient, @Inject(LaborEquipTradesConfig) public env: LaborEquipTradesConfig) {
    super(env.laborEquipTradesURI, 'labeqtrade', http);
  }

  getAllLabEqTrades(): Observable<LabEqTradeDto[]> {
    return this.get<LabEqTradeDto[]>();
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
