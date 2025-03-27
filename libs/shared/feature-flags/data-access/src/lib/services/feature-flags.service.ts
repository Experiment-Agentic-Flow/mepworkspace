import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { MepFeatureConfig } from '../config/feature-flags-config';
import { MepFeatureConfigService } from '../config/feature-flags-config.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Injectable({
  providedIn: 'root',
})
export class MepFeatureService {
  private readonly noFlagLoadedError = 'No flags loaded';

  constructor(
    @Inject(MepFeatureConfigService) private env: MepFeatureConfig,
    private httpClient: HttpClient,
    private mepToastService: MepToastService
  ) { }

  requestFeatureFlags(): Observable<string[]> {
    return this.httpClient.get<string[]>(this.env.featureFlagURI + '/v3/flags/listavailable').pipe(
      switchMap((data) => {
        if (data == null || data.length === 0) {
          return throwError({ message: this.noFlagLoadedError });
        }
        return of(data);
      }),
      catchError((error) => this.handleError(error))
    );
  }

  getFeatureFlagsByGroup(group: string): Observable<string[]> {
    // this should retrieve the feature flags specific to the group (in this case region) along with all flags not associated with a group
    return this.httpClient.get<string[]>(this.env.featureFlagURI + '/v3/flags/listavailable/' + group).pipe(
      switchMap((data) => {
        if (data == null || data.length === 0) {
          return throwError({ message: this.noFlagLoadedError });
        }
        return of(data);
      }),
      catchError((error) => this.handleError(error))
    );
  }

  isAvailableFeatureFlag(flagName: string): Observable<boolean> {
    return this.httpClient.get<boolean>(`${this.env.featureFlagURI}/v3/flags/IsAvailable/${flagName}`);
  }

  private handleError(error): Observable<any> {
    this.mepToastService.error('Something went wrong. Please try again later.');
    return throwError(() => error);
  }
}
