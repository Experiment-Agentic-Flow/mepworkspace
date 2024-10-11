import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  JSend,
  SaveSymbolPointCompanySettingsRequest,
  SymbolPoint,
  SymbolPointCompanySetting,
  SymbolPointUpdateRequest,
} from '@hcworkspace/shared/estimating/symbol-points/model';
import { SYMBOL_POINTS_BASE_URI } from '@hcworkspace/shared/estimating/symbol-points/tokens';

@Injectable({
  providedIn: 'root',
})
export class SymbolPointsService {
  constructor(
    @Inject(SYMBOL_POINTS_BASE_URI) private symbolPointsBaseUri: string,
    private http: HttpClient
  ) {}

  getAllIds() {
    return this.http.get<JSend<string[]>>(this.symbolPointsBaseUri + '/symbolpoint/all/ids');
  }

  getByIds(symbolPointIds: string[]) {
    return this.http.post<JSend<SymbolPoint[]>>(this.symbolPointsBaseUri + '/symbolpoint/list', { symbolPointIds });
  }

  getCompanySettings() {
    return this.http.get<JSend<SymbolPointCompanySetting>>(this.symbolPointsBaseUri + '/companySetting');
  }

  saveCompanySettings(request: SaveSymbolPointCompanySettingsRequest) {
    return this.http.post<JSend<SymbolPointCompanySetting>>(this.symbolPointsBaseUri + '/companySetting', request);
  }

  createCompanySymbolPoint(name: string, content: string) {
    return this.http.put<JSend<SymbolPoint>>(this.symbolPointsBaseUri + '/symbolpoint/', {
      name,
      content,
      fileType: 'svg',
    });
  }

  deleteSymbolPoints(symbolPointIds: string[]) {
    let params = new HttpParams();

    symbolPointIds.forEach((id) => {
      params = params.append('ids', id);
    });
    return this.http.delete<JSend<boolean>>(this.symbolPointsBaseUri + '/symbolpoint', { params });
  }

  updateSymbolPoint(updatedSymbolPoint: SymbolPointUpdateRequest) {
    return this.http.post<JSend<SymbolPointUpdateRequest>>(
      this.symbolPointsBaseUri + '/symbolpoint',
      updatedSymbolPoint
    );
  }
}
