import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { MepFeatureConfigService } from '../config/MepFeatureConfigService';
import { MepFeatureConfig } from '../config/MepFeatureConfig';
import { BehaviorSubject, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LogsFacade } from '@hcworkspace/logger';

@Injectable({
  providedIn: 'root'
})
export class MepFeatureService {
  private featureFlagsAcquired: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  featureFlagsAcquired$: Observable<boolean> = this.featureFlagsAcquired.asObservable();

  private featureFlags: BehaviorSubject<string[]> = new BehaviorSubject<string[]>(null);
  mepFeatureFlags$: Observable<string[]> = this.featureFlags.asObservable();

  constructor(
    @Inject(MepFeatureConfigService) private env: MepFeatureConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade
  ) {}

  fetchFeatureFlags() {
    this.requestFeatureFlags().subscribe(data =>  {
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
    return this.httpClient
      .get<string[]>(this.env.featureFlagURI + '/flags/listavailable/' + group)
      .pipe(catchError(error => this.handleError('Request feature flags based on region', error)));
  }

  private handleError(operation, error): Observable<any> {
    console.error(error);
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
