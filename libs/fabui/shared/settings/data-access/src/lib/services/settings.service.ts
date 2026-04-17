import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { SettingsDataAccessConfig } from '../config/settings.config';

export interface SettingsResponse {
  workshops: string[];
}

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private readonly httpClient = inject(HttpClient);
  private readonly dataAccessConfig = inject(SettingsDataAccessConfig);

  getSettings(): Observable<SettingsResponse> {
    //TODO: Test intentionally forcing an error to exercise failure handling
    // return throwError(() => new Error('Forced settings service error for toast msg testing'));

    // TODO: Replace with real API call once backend is ready. Mocked response for now.
    return of({
      workshops: ['Fabrication Bay A', 'Fabrication Bay B', 'Assembly Floor'],
    });
    // return this.httpClient.get<SettingsResponse>(`${this.dataAccessConfig.corsaApiUrl}/settings`);
  }
}
