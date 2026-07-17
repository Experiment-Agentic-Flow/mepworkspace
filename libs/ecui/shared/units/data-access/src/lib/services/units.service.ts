import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { Observable } from 'rxjs';
import { UnitOfMeasureAndMetadata } from '../models/dto/unitOfMeasureAndMetadata';
import { UnitConfig } from '../config/unit.config';
import { UnitDto } from '../models/dto/unit-dto';

@Injectable({
  providedIn: 'root',
})
export class UnitService {
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US' });
  private client = inject(HttpClient);
  private env = inject(UnitConfig);
  private readonly apiUri = this.env.unitURI;

  getUnitsMetaData(): Observable<UnitOfMeasureAndMetadata> {
    return this.client.get<UnitOfMeasureAndMetadata>(
      `${this.apiUri}/unitofmeasures/UnitsMetadata`,
      this.getRequestOptions()
    );
  }

  add<UnitDto>(value: UnitDto): Observable<UnitDto> {
    return this.client.post<UnitDto>(`${this.apiUri}/unitofmeasures`, value, this.getRequestOptions());
  }

  update<UnitDto>(id: string, patch: JsonPatch): Observable<UnitDto> {
    return this.client.patch<UnitDto>(`${this.apiUri}/unitofmeasures/${id}`, patch.items, this.getRequestOptions());
  }

  delete(id: string): Observable<boolean> {
    return this.client.delete<boolean>(`${this.apiUri}/unitofmeasures/${id}`, this.getRequestOptions());
  }

  restore(id: string): Observable<UnitDto> {
    return this.client.get<UnitDto>(`${this.apiUri}/unitofmeasures/${id}/restore`, this.getRequestOptions());
  }

  private getRequestOptions(): { headers: HttpHeaders } {
    const languageId = localStorage.getItem('languageId');
    if (languageId) {
      this.headers = this.headers.set('Accept-Language', languageId);
    }
    return { headers: this.headers };
  }
}
