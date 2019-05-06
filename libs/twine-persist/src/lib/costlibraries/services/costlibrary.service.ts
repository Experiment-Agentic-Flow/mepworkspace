import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CostLibraryDto, CostLibraryCreateDto } from '../models/costlibrary';

@Injectable({
  providedIn: 'root'
})
export class CostLibraryService {
  // Use persist or not
  // TODO: Delete when ready to turn on persist
  private realService = false;
  // TODO: Use right value from config svc; for dev, server side (mongo and CL svc) must be installed and running
  private costLibraryUrl: string;

  constructor(private http: HttpClient) {
    if (this.realService){
      // E.g. `${this.config.costLibraryURI}/customer/abc/libraries`
      this.costLibraryUrl = 'http://localhost:49792/customer/abc/libraries';
    }
    else
      this.costLibraryUrl = 'api/costlibraries';
  }

  getCostLibraries(): Observable<CostLibraryDto[]> {
    return this.http.get<CostLibraryDto[]>(this.costLibraryUrl);
  }

  createCostLibrary(costLibrary: CostLibraryCreateDto): Observable<CostLibraryCreateDto> {
    return this.http
      .post<CostLibraryCreateDto>(`${this.costLibraryUrl}/create`, costLibrary, { headers: this.headers })
      .pipe(tap(data => console.log('createCostLibrary: ' + JSON.stringify(data))));
  }

  // TODO: Return Spreadsheet
  getLibraryForSpreadsheet(id: string): Observable<any> {
    return this.http.get<any>(`${this.costLibraryUrl}/${id}/spreadsheet`);
  }

  deleteCostLibrary(id: string): Observable<boolean> {
    return this.http.delete<boolean>(`${this.costLibraryUrl}/${id}`);
  }

  updateCostLibrary(values: {[key: string]: any}): Observable<CostLibraryDto> {
    let id = values["id"];
    // Must use JSON patch format: http://jsonpatch.com/
    return this.http.patch<CostLibraryDto>(`${this.costLibraryUrl}/${id}`, this.buildJsonPatch(values));
  }

  private buildJsonPatch(values: {[key: string]: any}): object[] {
    let items = [];
    for (let key in values){
      if (key !== "id"){
        let item = {op: "replace", path: `/${key}`, value: values[key]};
        items.push(item);
      }
    }
    return items;
  }

  private readonly headers = new HttpHeaders({ 'Content-Type': 'application/json' });
}
