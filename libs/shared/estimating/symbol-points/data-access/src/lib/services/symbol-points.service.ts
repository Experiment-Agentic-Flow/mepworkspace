import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SymbolPointsConfig } from '../config/symbolPointsConfig';
import {
  DefaultSymbolPointIds,
  SymbolPointIds,
  SymbolPoints,
} from '@hcworkspace/shared/estimating/symbol-points/model';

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

  getSelectedSymbolPoints(): Observable<SymbolPointIds> {
    return this.http.get<SymbolPointIds>(this.env.symbolPointsURI + '/UserSetting');
  }

  saveSelectedSymbolPoints(selectedIDs: string[]): Observable<SymbolPointIds> {
    return this.http.post<SymbolPointIds>(this.env.symbolPointsURI + '/UserSetting', {
      chosenSymbolPointIds: selectedIDs,
    });
  }
}
