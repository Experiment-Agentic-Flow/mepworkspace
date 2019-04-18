import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CostLibraryDto } from '../models/costlibrary';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class CostlibraryService {
  private costLibraryUrl = 'api/costlibraries';

  constructor(private http: HttpClient) {}

  getCostLibraries(): Observable<CostLibraryDto[]> {
    return this.http.get<CostLibraryDto[]>(this.costLibraryUrl).pipe(tap(data => console.log(JSON.stringify(data))));
  }

  createCostLibrary(costLibrary: CostLibraryDto): Observable<CostLibraryDto> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http
      .post<CostLibraryDto>(this.costLibraryUrl, costLibrary, { headers: headers })
      .pipe(tap(data => console.log('createCostLibrary: ' + JSON.stringify(data))));
  }
}
