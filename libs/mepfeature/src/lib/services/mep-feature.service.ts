import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { MepFeatureConfigService } from '../config/MepFeatureConfigService';
import { MepFeatureConfig } from '../config/MepFeatureConfig';
import { BehaviorSubject, throwError, of } from 'rxjs';
import { catchError, switchMap, retryWhen, flatMap, delay, take, concat } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';
import { MepFeatureAuthApi } from "../publicapi/MepFeatureAuthApi";

@Injectable({
  providedIn: 'root'
})
export class MepFeatureService {
  private featureFlagsAcquired: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  featureFlagsAcquired$: Observable<boolean> = this.featureFlagsAcquired.asObservable();

  private featureFlags: BehaviorSubject<string[]> = new BehaviorSubject<string[]>(null);
  mepFeatureFlags$: Observable<string[]> = this.featureFlags.asObservable();

  private readonly noFlagLoadedError = 'No flags loaded';
  private readonly flagUnavailableError = 'Feature flags unavailable';

  constructor(
    @Inject(MepFeatureConfigService) private env: MepFeatureConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade,
    private authApi: MepFeatureAuthApi
  ) {}

  fetchFeatureFlags() {
    this.requestFeatureFlags().subscribe(data => {
      this.featureFlagsAcquired.next(true);
      this.featureFlags.next(data);
    });
  }

  fetchFeatureFlagsByGroup(group: string) {
    this.getFeatureFlagsByGroup(group).subscribe(data => {
      this.featureFlagsAcquired.next(true);
      this.featureFlags.next(data);
    });
  }

  requestFeatureFlags(): Observable<string[]> {
    return this.httpClient.get<string[]>(this.env.featureFlagURI + '/flags/listavailable').pipe();
  }

  getFeatureFlagsByGroup(group: string): Observable<string[]> {
    // this should retrieve the feature flags specific to the group (in this case region) along with all flags not associated with a group
    return this.httpClient.get<string[]>(this.env.featureFlagURI + '/flags/listavailable/' + group).pipe(
      switchMap(data => {
        if (data == null || data.length === 0) {
          console.log(this.noFlagLoadedError);
          return throwError(this.noFlagLoadedError);
        } else if (data.indexOf('TruEst_App') === -1) {
          console.log('Feature flags are not fetched properly');
          return throwError(this.noFlagLoadedError);
        }
        return of(data);
      }),
      retryWhen(error => error.pipe(
        flatMap(error => {
          if (error === this.noFlagLoadedError) {
            return of(error).pipe(delay(2000));
          }
          return throwError(error);
        }),
        take(5),
        concat(throwError({message: this.flagUnavailableError}))
      )),
      catchError(error => this.handleError('Request feature flags based on region', error))
    );
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');

    //in case of 5 retry requests to feature flags service, force user to logout
    if (error.message === this.flagUnavailableError) {
      this.authApi.logout();
    }
    return throwError(error);
  }
}
