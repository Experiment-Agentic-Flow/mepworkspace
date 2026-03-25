import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import { PublicationType } from '@hcworkspace/building-materials-publications/file-generation/model';

@Injectable({
  providedIn: 'root',
})
export class FileGenerationService {
  private readonly httpClient = inject(HttpClient);

  private readonly baseUri = 'url';

  getPublicationTypes(mockResponse: boolean = true): Observable<PublicationType[]> {
    // TODO: Remove mock data when BE will be ready
    if (mockResponse) {
      const mockPublicationTypes: PublicationType[] = [
        { publicationKey: 1, shortName: 'ED', name: 'Electrical Distributor Price Directory' },
        { publicationKey: 2, shortName: 'ES', name: 'Electrical Supplies Price Directory' },
        { publicationKey: 5, shortName: 'ETB', name: 'Electrical Trade Book' },
        { publicationKey: 6, shortName: 'NPI', name: 'National Price Index' },
      ];

      return of<PublicationType[]>(mockPublicationTypes).pipe(delay(500));
    }

    return this.httpClient.get<PublicationType[]>(`${this.baseUri}/publicationTypes`);
  }
}
