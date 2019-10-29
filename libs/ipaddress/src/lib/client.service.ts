import { PersistConfig, PersistConfigService } from '@hcworkspace/persist';
import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  constructor(@Inject(PersistConfigService) private env: PersistConfig, private http: HttpClient) {}
  public getUserIp(): Observable<any> {
    return this.http.get(this.env.ipServiceURI);
  }
}
