import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { TYPICALS_REFERENCE_DATA_BASE_URI } from '@hcworkspace/hcui/typicals/tokens';

@Injectable({
  providedIn: 'root',
})
export class TypicalsService {
  constructor(
    @Inject(TYPICALS_REFERENCE_DATA_BASE_URI) private typicalsReferenceDataURI: string,
    private httpClient: HttpClient
  ) {}

  savedTypical(): Observable<boolean> {
    return this.httpClient.get<boolean>(this.typicalsReferenceDataURI + '/referencedata');
  }
}
