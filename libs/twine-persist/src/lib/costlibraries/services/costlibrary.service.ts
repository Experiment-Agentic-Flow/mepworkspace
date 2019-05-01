import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CostLibraryDto } from '../models/costlibrary';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class CostLibraryService {
  private realService = false;
  // TODO: Use right value; for dev, server side (mongo and CL API) must be installed and running
  private costLibraryUrl: string;

  constructor(private http: HttpClient) {
    if (this.realService)
      this.costLibraryUrl = 'http://localhost:49792/customer/abc/libraries';
    else
      this.costLibraryUrl = 'api/costlibraries';
  }

  getCostLibraries(): Observable<CostLibraryDto[]> {
    return this.http.get<CostLibraryDto[]>(this.costLibraryUrl);
  }

  createCostLibrary(costLibrary: CostLibraryDto): Observable<CostLibraryDto> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http
      .post<CostLibraryDto>(this.costLibraryUrl, costLibrary, { headers: headers })
      .pipe(tap(data => console.log('createCostLibrary: ' + JSON.stringify(data))));
  }

  // TODO: Spreadsheet
  getLibraryForSpreadsheet(id: string): Observable<any> {
    return this.http.get<any>(`${this.costLibraryUrl}/${id}/spreadsheet`);
  }
}
