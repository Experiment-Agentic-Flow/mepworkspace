import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import {
  FieldSet,
  Format,
  Manufacturer,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials-publications/file-generation/tokens';

@Injectable({
  providedIn: 'root',
})
export class FileGenerationService {
  private readonly httpClient = inject(HttpClient);
  private readonly baseUri = inject(CONTENT_BASE_URI);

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

  getManufacturers(mockResponse: boolean = true): Observable<Manufacturer[]> {
    // TODO: Remove mock data when BE will be ready
    if (mockResponse) {
      const mockManufacturers: Manufacturer[] = [
        {
          id: '0',
          publicationType: 'ES',
          formatName: 'ES General',
          formatId: 2,
          fieldSetName: 'ES General',
          fieldSetId: 2,
          section: '290',
          page: '12',
          manufacturerName: 'Easton Bussman',
          subtitle: '',
          manufacturerUCC: '051712',
          tscZone: '0',
          manufacturerZone: '800',
          issueDate: '03/23/2026',
        },
        {
          id: '1',
          publicationType: 'ES',
          formatName: 'ES General',
          formatId: 2,
          fieldSetName: 'ES General',
          fieldSetId: 2,
          section: '580',
          page: '12',
          manufacturerName: 'BXand Flex Fittings',
          subtitle: '',
          manufacturerUCC: '900070',
          tscZone: '0',
          manufacturerZone: '801',
          issueDate: '03/03/2026',
        },
        {
          id: '2',
          publicationType: 'ED',
          formatName: 'ED General',
          formatId: 1,
          fieldSetName: 'ED General',
          fieldSetId: 1,
          section: '360',
          page: '20',
          manufacturerName: 'Sea Gulloln',
          subtitle: '',
          manufacturerUCC: '785652',
          tscZone: '0',
          manufacturerZone: '802',
          issueDate: '03/07/2026',
        },
        {
          id: '3',
          publicationType: 'ES',
          formatName: 'ES General',
          formatId: 2,
          fieldSetName: 'ES Multiven',
          fieldSetId: 3,
          section: '40',
          page: '20',
          manufacturerName: 'Panasonic Ventilation Fans',
          subtitle: '',
          manufacturerUCC: '37988',
          tscZone: '0',
          manufacturerZone: '803',
          issueDate: '03/10/2026',
        },
        {
          id: '4',
          publicationType: 'ES',
          formatName: 'ES General',
          formatId: 2,
          fieldSetName: 'ES General',
          fieldSetId: 2,
          section: '40',
          page: '20',
          manufacturerName: 'Siltron',
          subtitle: 'Removed 12:15',
          manufacturerUCC: '37988',
          tscZone: '0',
          manufacturerZone: '803',
          issueDate: '03/12/2026',
        },
      ];

      return of<Manufacturer[]>(mockManufacturers).pipe(delay(500));
    }

    return this.httpClient.get<Manufacturer[]>(`${this.baseUri}/manufacturers`);
  }

  getFormats(mockResponse: boolean = true): Observable<Format[]> {
    // TODO: Remove mock data when BE will be ready
    if (mockResponse) {
      const mockFormats: Format[] = [
        { key: 1, name: 'ED General' },
        { key: 2, name: 'ES General' },
        { key: 3, name: 'ES Multiven' },
        { key: 4, name: 'ETB General' },
        { key: 5, name: 'NPI General' },
      ];

      return of<Format[]>(mockFormats).pipe(delay(500));
    }

    return this.httpClient.get<Format[]>(`${this.baseUri}/formats`);
  }

  getFieldSets(mockResponse: boolean = true): Observable<FieldSet[]> {
    // TODO: Remove mock data when BE will be ready
    if (mockResponse) {
      const mockFieldSets: FieldSet[] = [
        { key: 1, name: 'ED General' },
        { key: 2, name: 'ES General' },
        { key: 3, name: 'ES Multiven' },
        { key: 4, name: 'ETB General' },
        { key: 5, name: 'NPI General' },
      ];

      return of<FieldSet[]>(mockFieldSets).pipe(delay(500));
    }

    return this.httpClient.get<FieldSet[]>(`${this.baseUri}/fieldSets`);
  }
}
