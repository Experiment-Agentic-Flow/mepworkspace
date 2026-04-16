import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import {
  Export,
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

  getExports(): Observable<Export[]> {
    return this.httpClient.get<Export[]>(`${this.baseUri}/Exports`);
  }

  getPublicationTypes(): Observable<PublicationType[]> {
    return this.httpClient.get<PublicationType[]>(`${this.baseUri}/Types`);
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

  getFormats(): Observable<Format[]> {
    return this.httpClient.get<Format[]>(`${this.baseUri}/Formats`);
  }

  getFieldSets(): Observable<FieldSet[]> {
    return this.httpClient.get<FieldSet[]>(`${this.baseUri}/FieldSets`);
  }
}
