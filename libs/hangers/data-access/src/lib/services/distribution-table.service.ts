import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DistributionPreferences } from '../models/distribution-preferences.model';
import { Table } from '../models/table.model';
import 'rxjs/add/observable/of';

@Injectable({
  providedIn: 'root',
})
export class DistributionTableService {
  baseUrl = 'http://localhost:49791/api/';

  constructor(private http: HttpClient) {}

 table: {
    id: '5fca0b620737f008b936afb7',
    presetName: 'demo',
    distributionDimensionsList: [
      { diameter: 10, maxHangersDistance: 6 },
      { diameter: 88, maxHangersDistance: 45 },
    ],
  };
   tables: [
    {
      id: '5fca0b620737f008b936afb3',
      presetName: 'first',
      distributionDimensionsList: [
        { diameter: 1, maxHangersDistance: 63 },
        { diameter: 123, maxHangersDistance: 29 },
      ],
    },
    {
      id: '5fca0b620737f008b936afb4',
      presetName: 'second',
      distributionDimensionsList: [
        { diameter: 34, maxHangersDistance: 83 },
        { diameter: 19, maxHangersDistance: 2 },
        { diameter: 33, maxHangersDistance: 73 },
        { diameter: 55, maxHangersDistance:64 },
      ],
    },
    {
      id: '5fca0b620737f008b936afb5',
      presetName: 'third',
      distributionDimensionsList: [
        { diameter: 2, maxHangersDistance: 82 },
        { diameter: 3, maxHangersDistance: 2 },
        { diameter: 77, maxHangersDistance: 24 }
      ],
    },
    {
      id: '5fca0b620737f008b936afb6',
      presetName: 'fourth',
      distributionDimensionsList: [
        { diameter: 10, maxHangersDistance: 50 },
      ],
    },
    {
      id: '5fca0b620737f008b936afb8',
      presetName: 'fifth',
      distributionDimensionsList: [
        { diameter: 1, maxHangersDistance: 63 },
        { diameter: 123, maxHangersDistance: 29 },
        { diameter: 2, maxHangersDistance: 82 },
        { diameter: 3, maxHangersDistance: 2 },
        { diameter: 77, maxHangersDistance: 24 }
      ],
    },
  ];

  getAllTablesHardcoded(): Observable<any>{
    return Observable.of(this.tables);
  }

  getHardcodedTable(): Observable<any>{
    return Observable.of(this.table);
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
