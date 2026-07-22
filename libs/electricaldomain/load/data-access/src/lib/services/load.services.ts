import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { LoadDataAccessConfig } from '../config/load.config';
import {
  CalculateCurrentRequest,
  CalculateTruePowerRequest,
  GetIs30mARcdRequiredRequest,
  GetIsAfddRequiredRequest,
  LoadEntity,
  ViewLoad,
} from '../+state/load.models';
import { ApplyResponse } from '../../../../../common/data-access/src/lib/common.models';
import { TranslocoService } from '@jsverse/transloco';

const LOAD_ENDPOINT = 'load';
const CALC_ENDPOINT = 'calculation';
@Injectable({
  providedIn: 'root',
})
export class LoadService {
  constructor(
    private httpClient: HttpClient,
    @Inject(LoadDataAccessConfig) private env: LoadDataAccessConfig,
    private translocoService: TranslocoService
  ) {}

  getLoadOptions(projectId: string, loadId: string): Observable<LoadEntity> {
    console.log('%cGetLoadOptions URL:', 'background: black; color: Orange');
    var url = `${this.env.loadLogic_URI}/${LOAD_ENDPOINT}/${projectId}/${loadId}`;
    console.log(url);
    let lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    return this.httpClient.get<LoadEntity>(url, { headers: { 'Accept-Language': lang } });
  }

  getLoadOptionsWithCurrentState(
    projectId: string,
    loadId: string,
    currentState: ViewLoad,
    loadTypeChanged: boolean
  ): Observable<LoadEntity> {
    console.log('%cGetLoadOptionsWithCurrentState URL:', 'background: black; color: Orange');
    var url = `${this.env.loadLogic_URI}/${LOAD_ENDPOINT}/${projectId}/${loadId}?loadTypeChanged=${loadTypeChanged}`;
    console.log(url);
    let lang = this.translocoService.getActiveLang() ?? this.translocoService.getDefaultLang();
    return this.httpClient.post<LoadEntity>(url, currentState, { headers: { 'Accept-Language': lang } });
  }

  applyLoadChanges(projectId: string, loadId: string, proposedState: ViewLoad): Observable<ApplyResponse> {
    console.log('%cApplyLoadChanges URL:', 'background: black; color: Orange');
    var url = `${this.env.loadLogic_URI}/${LOAD_ENDPOINT}/apply/${projectId}/${loadId}`;
    console.log(url);
    return this.httpClient.post<ApplyResponse>(url, proposedState);
  }

  getIs30mARcdRequired(
    getIs30mARcdRequiredRequest: GetIs30mARcdRequiredRequest
  ): Observable<boolean | null | undefined> {
    console.log('%cGetIs30mARcdRequired URL:', 'background: black; color: Orange');
    var url = `${this.env.loadLogic_URI}/${CALC_ENDPOINT}/getIs30mARcdRequired`;
    return this.httpClient.post<boolean | null | undefined>(url, getIs30mARcdRequiredRequest);
  }

  getIsAfddRequired(getIsAfddRequiredRequest: GetIsAfddRequiredRequest): Observable<boolean | null | undefined> {
    console.log('%cGetIsAfddRequired URL:', 'background: black; color: Orange');
    var url = `${this.env.loadLogic_URI}/${CALC_ENDPOINT}/getIsAfddRequired`;
    return this.httpClient.post<boolean | null | undefined>(url, getIsAfddRequiredRequest);
  }

  calculateTruePower(calculateTruePowerRequest: CalculateTruePowerRequest): Observable<number | undefined> {
    console.log('%cCalculateTruePower URL:', 'background: black; color: Orange');
    var url = `${this.env.loadLogic_URI}/${CALC_ENDPOINT}/calculateTruePower`;
    return this.httpClient.post<number | undefined>(url, calculateTruePowerRequest);
  }

  calculateCurrent(calculateCurrentRequest: CalculateCurrentRequest): Observable<number | undefined> {
    console.log('%cCalculateCurrent URL:', 'background: black; color: Orange');
    var url = `${this.env.loadLogic_URI}/${CALC_ENDPOINT}/calculateCurrent`;
    return this.httpClient.post<number | undefined>(url, calculateCurrentRequest);
  }
}
