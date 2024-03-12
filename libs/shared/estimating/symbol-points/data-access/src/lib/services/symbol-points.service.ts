import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  CompanySymbolPointsIds,
  DefaultSymbolPointIds,
  SymbolPointIds,
  SymbolPointResponse,
  SymbolPoints
} from '@hcworkspace/shared/estimating/symbol-points/model';
import { SYMBOL_POINTS_BASE_URI } from '@hcworkspace/shared/estimating/symbol-points/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SymbolPointsService {
  constructor(@Inject(SYMBOL_POINTS_BASE_URI) private symbolPointsBaseUri, private http: HttpClient) {}
  getAllIds(): Observable<DefaultSymbolPointIds> {
    return this.http.get<DefaultSymbolPointIds>(this.symbolPointsBaseUri + '/all/ids');
  }

  getByIds(IDs: string[]): Observable<SymbolPoints> {
    return this.http.post<SymbolPoints>(this.symbolPointsBaseUri + '/list', { symbolPointIds: IDs });
  }

  getSelectedSymbolPointsIds(): Observable<SymbolPointIds> {
    return this.http.get<SymbolPointIds>(this.symbolPointsBaseUri + '/UserSetting');
  }

  saveSelectedSymbolPoints(selectedIDs: string[]): Observable<SymbolPointIds> {
    return this.http.post<SymbolPointIds>(this.symbolPointsBaseUri + '/UserSetting', {
      chosenSymbolPointIds: selectedIDs,
    });
  }

  getCompanySelectedSymbolPointsIds(): Observable<CompanySymbolPointsIds> {
    return this.http.get<CompanySymbolPointsIds>(this.symbolPointsBaseUri + '/CompanySetting');
  }

  saveCompanySelectedSymbolPointIds(
    selectedIds: string[],
    areDefaultSymbolPointIds: boolean
  ): Observable<CompanySymbolPointsIds> {
    return this.http.post<CompanySymbolPointsIds>(this.symbolPointsBaseUri + '/CompanySetting', {
      chosenSymbolPointIds: selectedIds,
      areDefaultSymbolPointIds,
    });
  }

  createCompanySymbolPoint(name: string, content: string): Observable<SymbolPointResponse> {
    return this.http.put<SymbolPointResponse>(this.symbolPointsBaseUri, {
      name,
      content,
      fileType: 'svg',
    });
  }
}
