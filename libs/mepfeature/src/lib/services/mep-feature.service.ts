import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { MepFeatureConfigService } from '../config/MepFeatureConfigService';
import { MepFeatureConfig } from '../config/MepFeatureConfig';
import { throwError, of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';

@Injectable({
  providedIn: 'root'
})
export class MepFeatureService {
  private readonly noFlagLoadedError = 'No flags loaded';

  constructor(
    @Inject(MepFeatureConfigService) private env: MepFeatureConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade
  ) {}

  requestFeatureFlags(): Observable<string[]> {
    return this.httpClient.get<string[]>(this.env.featureFlagURI + '/flags/listavailable').pipe(
      switchMap(data => {
        if (data == null || data.length === 0) {
          console.log(this.noFlagLoadedError);
          return throwError({ message: this.noFlagLoadedError });
        } else if (data.indexOf('TruEst_App') === -1) {
          console.log('Feature flags are not fetched properly');
          return throwError({ message: this.noFlagLoadedError });
        }
        return of(data);
      }),
      catchError(error => this.handleError('Request feature flags', error))
    );
  }

  getFeatureFlagsByGroup(group: string): Observable<string[]> {
    // this should retrieve the feature flags specific to the group (in this case region) along with all flags not associated with a group
    return this.httpClient.get<string[]>(this.env.featureFlagURI + '/flags/listavailable/' + group).pipe(
      switchMap(data => {
        if (data == null || data.length === 0) {
          console.log(this.noFlagLoadedError);
          return throwError({ message: this.noFlagLoadedError });
        } else if (data.indexOf('TruEst_App') === -1) {
          console.log('Feature flags are not fetched properly');
          return throwError({ message: this.noFlagLoadedError });
        }
        return of(data);
      }),
      catchError(error => this.handleError('Request feature flags based on region', error))
    );
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
