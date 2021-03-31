import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DistributionPreferences } from '../models/distribution-preferences.model';
import { Table } from '../models/table.model';
import { from } from 'rxjs';
import { HarcodedUserTables } from '../repositories/harcoded-user-tables.repository';

@Injectable({
  providedIn: 'root'
})
export class DistributionTableService {
  baseUrl = 'http://localhost:49791/api/';

  constructor(private http: HttpClient) {}

  getAllTablesHardcoded(): Observable<any>{
    return from(HarcodedUserTables.Tables);
  }

  getHardcodedTable(): Observable<any>{
    return from([HarcodedUserTables.Table]);
  }
  
  getDistributionPreferences(userId: string) {
    return this.http.get(this.baseUrl + `DistributionPreferences/${userId}`);
  }

  getAllTables(): Observable<any> {
    return this.http.get(this.baseUrl + 'Table');
  }

  checkIfApiIsAvailable() {
    return this.http.get(this.baseUrl + 'Status/online', { observe: 'response' });
  }

  getTable(tableId: string): Observable<any> {
    return this.http.get(this.baseUrl + 'Table/' + tableId);
  }

  createTable(model: any): Observable<any> {
    return this.http.post(this.baseUrl + 'Table/create', model);
  }

  updateTable(tableId: string, model: any): Observable<any> {
    return this.http.put(this.baseUrl + `Table/update/${tableId}`, model);
  }

  deleteTable(tableId: string) {
    return this.http.delete<Table>(this.baseUrl + `Table/delete/${tableId}`);
  }

  updateDistributionPreferences(userId: string, updatedPreference: DistributionPreferences) {
    return this.http.put(this.baseUrl + `DistributionPreferences/update/${userId}`, updatedPreference);
  }
}