import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { PersistConfig  } from '@hcworkspace/data-models/estimate-models';
import { PersistConfigService } from '../config/services/persist-config.service';


@Injectable()
export class McaaAuthService {
  constructor(@Inject(PersistConfigService) private persistConfig: PersistConfig, private httpClient: HttpClient) { }

  isTokenValid(token: string): Observable<boolean> {
    const encodedToken = encodeURIComponent(token);
    return this.httpClient.post<boolean>(`${this.persistConfig.mcaaWebLemURI}/members/member/${encodedToken}`, null);
  }
}