import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  CompanySymbolPointsIds,
  DefaultSymbolPointIds,
  SymbolPointIds,
  SymbolPoints,
} from '@hcworkspace/shared/estimating/symbol-points/model';
import { Observable } from 'rxjs';
import { SymbolPointsConfig } from '../config/symbolPointsConfig';

@Injectable({
  providedIn: 'root',
})
export class SymbolPointsService {
  constructor(private http: HttpClient, @Inject(SymbolPointsConfig) private env: SymbolPointsConfig) {}
  getDefaultIds(): Observable<DefaultSymbolPointIds> {
    return this.http.get<DefaultSymbolPointIds>(this.env.symbolPointsURI + '/default/ids');
  }

  getByIds(IDs: string[]): Observable<SymbolPoints> {
    return this.http.post<SymbolPoints>(this.env.symbolPointsURI + '/list', { symbolPointIds: IDs });
  }

  getSelectedSymbolPointsIds(): Observable<SymbolPointIds> {
    return this.http.get<SymbolPointIds>(this.env.symbolPointsURI + '/UserSetting');
  }

  saveSelectedSymbolPoints(selectedIDs: string[]): Observable<SymbolPointIds> {
    return this.http.post<SymbolPointIds>(this.env.symbolPointsURI + '/UserSetting', {
      chosenSymbolPointIds: selectedIDs,
    });
  }

  getCompanySelectedSymbolPointsIds(): Observable<CompanySymbolPointsIds> {
    return this.http.get<CompanySymbolPointsIds>(this.env.symbolPointsURI + '/CompanySetting');
  }

  saveCompanySelectedSymbolPointIds(
    selectedIds: string[],
    areDefaultSymbolPointIds: boolean
  ): Observable<CompanySymbolPointsIds> {
    return this.http.post<CompanySymbolPointsIds>(this.env.symbolPointsURI + '/CompanySetting', {
      chosenSymbolPointIds: selectedIds,
      areDefaultSymbolPointIds,
    });
  }
}
