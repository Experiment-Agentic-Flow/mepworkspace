import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SymbolPointsConfig } from '../config/symbolPointsConfig'; 
import { SymbolPoint } from './+state/symbol-points/symbol-points.models';

@Injectable({
  providedIn: 'root'
})
export class SymbolPointsService {

  constructor( private http: HttpClient, @Inject(SymbolPointsConfig) private env: SymbolPointsConfig) { }
  getSymbolPointIDs(): Observable<object>{
    return this.http.get<string[]>(this.env.symbolPointsURI + '/default/ids');
  }

  getAllSymbolPoints(IDs): Observable<object>{
    return this.http.post<SymbolPoint[]>(this.env.symbolPointsURI + '/list', {symbolPointIds: IDs});
  }
}
