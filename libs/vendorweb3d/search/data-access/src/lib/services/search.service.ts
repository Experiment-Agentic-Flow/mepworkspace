import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class SearchService {

  apiUrl = 'https://dev-buildingdata.mepdevelopment.net';
  constructor(private httpClient: HttpClient) {}

  getItems(startIndex: number, recordCount: number) {
    const url = `${this.apiUrl}/v1/fittingdata/query`;
    const payload = {"searchWords": "valve", "startIndex": startIndex, "recordCount": recordCount};
    const headers = new HttpHeaders({
      'api-key': 'lG+VAVVSOFeIFEO9tKwVqDsjlQn9A5TZZKaZ8hm8Iq/oYg0F80yTd2ffWYOMVqm6',
      'user-key': 'Fabrication AddIn',
      'imagesFolder': 'sysque'
    });

    return this.httpClient.post<any>(url, payload, { headers });
  }
}
