import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { Observable, of, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { MepFeatureConfig } from '../config/feature-flags-config';
import { MepFeatureConfigService } from '../config/feature-flags-config.service';

@Injectable({
  providedIn: 'root',
})
export class MepFeatureService {
  private readonly noFlagLoadedError = 'No flags loaded';

  constructor(
    @Inject(MepFeatureConfigService) private env: MepFeatureConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade
  ) { }

  requestFeatureFlags(): Observable<string[]> {
    return this.httpClient.get<string[]>(this.env.featureFlagURI + '/v3/flags/listavailable').pipe(
      switchMap((data) => {
        console.log('requestFeatureFlags', data);
        if (data == null || data.length === 0) {
          return throwError({ message: this.noFlagLoadedError });
        } else if (data.indexOf('TruEst_App') === -1) {
          return throwError({ message: this.noFlagLoadedError });
        }
        return of(data);
      }),
      catchError((error) => this.handleError('Request feature flags', error))
    );
  }

  getFeatureFlagsByGroup(group: string): Observable<string[]> {
    // this should retrieve the feature flags specific to the group (in this case region) along with all flags not associated with a group
    return this.httpClient.get<string[]>(this.env.featureFlagURI + '/v3/flags/listavailable/' + group).pipe(
      switchMap((data) => {
        console.log('getFeatureFlagsByGroup', data);

        if (data == null || data.length === 0) {
          return throwError({ message: this.noFlagLoadedError });
        } else if (data.indexOf('TruEst_App') === -1) {
          return throwError({ message: this.noFlagLoadedError });
        }
        return of(data);
      }),
      catchError((error) => this.handleError('Request feature flags based on region', error))
    );
  }

  isAvailableFeatureFlag(flagName: string): Observable<boolean> {
    return this.httpClient.get<boolean>(`${this.env.featureFlagURI}/v3/flags/IsAvailable/${flagName}`);
  }

  private handleError(operation, error): Observable<any> {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
