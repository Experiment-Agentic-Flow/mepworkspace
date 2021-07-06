import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SymbolPointsConfig } from '../config/symbolPointsConfig'; 

@Injectable({
  providedIn: 'root'
})
export class SymbolPointsService {

  constructor( private http: HttpClient, @Inject(SymbolPointsConfig) private env: SymbolPointsConfig) { }
  getSymbolPointIDs(): Observable<any>{
    return this.http.get<any[]>(this.env.symbolPointsURI + '/default/ids');
  }

  getAllSymbolPoints(IDs): Observable<any>{
    return this.http.post<any[]>(this.env.symbolPointsURI + '/list', {symbolPointIds: IDs});
  }
}
