import { IpaddressConfig } from './config/models/ipaddress-config';
import { IpaddressConfigService } from './config/services/ipaddress-config.service';
import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  constructor(@Inject(IpaddressConfigService) private env: IpaddressConfig, private http: HttpClient) {}
  public getUserIp(): Observable<any> {
    return this.http.get(this.env.ipServiceURI);
  }
}