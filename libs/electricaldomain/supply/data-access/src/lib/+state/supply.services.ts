import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { throwErrorObservableWithAlertMessage } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import {
  ApplyResponse,
  ElectricalConnectionType,
  FaultLevels,
  FaultLevelsResponse,
  OptionsWrapper,
  Phase,
  TnEarthingSettings,
  TnEarthingSettingsOptions,
  TnFaultLevelRequest,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable } from 'rxjs';
import { SupplyDataAccessConfig } from '../config/supply.config';
import { GetFaultLevelsRequest, SupplyEntity, ViewSupply } from './supply.models';

const SUPPLY_ENDPOINT = 'supply';
const CALC_ENDPOINT = 'calculation';
@Injectable({
  providedIn: 'root',
})
export class SupplyService {
  constructor(
    private httpClient: HttpClient,
    @Inject(SupplyDataAccessConfig) private env: SupplyDataAccessConfig,
    private translocoService: TranslocoService
  ) {}

  getSupplyOptions(projectId: string, supplyId: string): Observable<SupplyEntity> {
    console.log('%cGetSupplyOptions URL:', 'background: black; color: Orange');
    var url = `${this.env.supplyLogic_URI}/${SUPPLY_ENDPOINT}/${projectId}/${supplyId}`;
    console.log(url);

    let lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    return this.httpClient.get<SupplyEntity>(url, { headers: { 'Accept-Language': lang } });
  }

  getSupplyOptionsWithCurrentState(
    projectId: string,
    supplyId: string,
    currentState: ViewSupply
  ): Observable<SupplyEntity> {
    console.log('%cGetSupplyOptionsWithCurrentState URL:', 'background: black; color: Orange');
    var url = `${this.env.supplyLogic_URI}/${SUPPLY_ENDPOINT}/${projectId}/${supplyId}`;
    console.log(url);

    let lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    return this.httpClient.post<SupplyEntity>(url, currentState, { headers: { 'Accept-Language': lang } });
  }

  getSinglePhaseNominalVoltage(threePhaseVoltage: number): Observable<number> {
    console.log('%cGetSinglePhaseNominalVoltage URL:', 'background: black; color: Orange');
    return this.httpClient.get<number>(
      `${this.env.supplyLogic_URI}/${CALC_ENDPOINT}/singlephasenominalvoltage/${threePhaseVoltage}`
    );
  }

  getThreePhaseNominalVoltage(singlePhaseVoltage: number): Observable<number> {
    console.log('%cGetThreePhaseNominalVoltage URL:', 'background: black; color: Orange');
    return this.httpClient.get<number>(
      `${this.env.supplyLogic_URI}/${CALC_ENDPOINT}/threephasenominalvoltage/${singlePhaseVoltage}`
    );
  }

  updateSupply(projectId: string, supplyId: string, proposedState: ViewSupply): Observable<ApplyResponse> {
    console.log('%cUpdateSupply URL:', 'background: black; color: Orange');
    console.log(`${this.env.supplyLogic_URI}/${SUPPLY_ENDPOINT}/apply/${projectId}/${supplyId}`);
    return this.httpClient.post<ApplyResponse>(
      `${this.env.supplyLogic_URI}/${SUPPLY_ENDPOINT}/apply/${projectId}/${supplyId}`,
      proposedState
    );
  }

  getFaultLevels(getFaultLevelsRequest: GetFaultLevelsRequest): Observable<FaultLevels> {
    console.log('%cGetFaultLevels URL:', 'background: black; color: Orange');
    console.log('getFaultLevelsRequest.type: ' + getFaultLevelsRequest.type);
    return this.httpClient.post<FaultLevels>(
      `${this.env.supplyLogic_URI}/${CALC_ENDPOINT}/getFaultLevels`,
      getFaultLevelsRequest
    );
  }

  getTnEarthingsSettingsOptions(
    phase: Phase,
    proposedState: TnEarthingSettings
  ): Observable<OptionsWrapper<TnEarthingSettings, TnEarthingSettingsOptions>> {
    console.log('%cUpdateTnEarthingOptions URL:', 'background: black; color: Orange');
    console.log(`${this.env.supplyLogic_URI}/${SUPPLY_ENDPOINT}/tnearthing/${phase}`);
    return throwErrorObservableWithAlertMessage(
      'The "getTnEarthingsSettingsOptions" service is disabled for the moment.'
    );
    // return this.httpClient.post<OptionsWrapper<TnEarthingSettings, TnEarthingSettingsOptions>>(`${this.env.supplyLogic_URI}/${SUPPLY_ENDPOINT}/tnearthing/${phase}`,proposedState);
  }

  getTnEarthingsSettingsOptionsCt(
    connectionType: ElectricalConnectionType,
    proposedState: TnEarthingSettings
  ): Observable<OptionsWrapper<TnEarthingSettings, TnEarthingSettingsOptions>> {
    console.log('%cUpdateTnEarthingOptions URL:', 'background: black; color: Orange');
    console.log(`${this.env.supplyLogic_URI}/${SUPPLY_ENDPOINT}/tnearthing/${connectionType}`);
    return throwErrorObservableWithAlertMessage(
      'The "getTnEarthingsSettingsOptions" service is disabled for the moment.'
    );
    // return this.httpClient.post<OptionsWrapper<TnEarthingSettings, TnEarthingSettingsOptions>>(`${this.env.supplyLogic_URI}/${SUPPLY_ENDPOINT}/tnearthing/${phase}`,proposedState);
  }

  getFaultLevelsByTnSupply(tnFaultLevelRequest: TnFaultLevelRequest): Observable<FaultLevelsResponse> {
    console.log('%cGetFaultLevelsByTnSupply URL:', 'background: black; color: Orange');
    return throwErrorObservableWithAlertMessage('The "getFaultLevelsByTnSupply" service is disabled for the moment.');
    // return this.httpClient.post<FaultLevelsResponse>(`${this.env.supplyLogic_URI}/${CALC_ENDPOINT}/tnfaultlevels`, tnFaultLevelRequest);
  }
}
