import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { MepFeatureConfigService } from '../config/MepFeatureConfigService';
import { MepFeatureConfig } from '../config/MepFeatureConfig';


@Injectable({
  providedIn: 'root'
})
export class RestFeatureService {
  
  constructor(@Inject(MepFeatureConfigService) private env: MepFeatureConfig, private httpClient: HttpClient) {
  }

  
  requestFeatureFlags(): Observable<string[]> {
    return this.httpClient.get<string[]>(this.env.featureFlagURI + '/flags/listavailable').pipe();
  }

}


