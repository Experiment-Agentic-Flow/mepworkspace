import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { MepFeatureConfigService } from '../config/MepFeatureConfigService';
import { MepFeatureConfig } from '../config/MepFeatureConfig';
import { BehaviorSubject } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class MepFeatureService {

  private featureFlagsAcquired: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  featureFlagsAcquired$: Observable<boolean> = this.featureFlagsAcquired.asObservable();

  private featureFlags: BehaviorSubject<string []> = new BehaviorSubject<string []>(null);
  mepFeatureFlags$: Observable<string []> = this.featureFlags.asObservable();

  constructor(@Inject(MepFeatureConfigService) private env: MepFeatureConfig, private httpClient: HttpClient) {
  }

  fetchFeatureFlags() {
    this.requestFeatureFlags().subscribe(data => {
      this.featureFlagsAcquired.next(true);
      this.featureFlags.next(data);
    })
  }

  requestFeatureFlags(): Observable<string[]> {
    console.log('request feature flags');
    return this.httpClient.get<string[]>(this.env.featureFlagURI + '/flags/listavailable').pipe();
  }

}


