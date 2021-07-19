import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SymbolPointsConfig } from '../config/symbolPointsConfig';
import { SymbolPoints } from '../models/symbol-points.model';
import { SymbolPointIds } from '../models/symbol-point-ids.model';

@Injectable({
  providedIn: 'root'
})
export class SymbolPointsService {

  constructor( private http: HttpClient, @Inject(SymbolPointsConfig) private env: SymbolPointsConfig) { }
  getDefaultIds(): Observable<SymbolPointIds>{
    return this.http.get<SymbolPointIds>(this.env.symbolPointsURI + '/default/ids');
  }

  getByIds(IDs: string[]): Observable<SymbolPoints>{
    return this.http.post<SymbolPoints>(this.env.symbolPointsURI + '/list', {symbolPointIds: IDs});
  }
}
