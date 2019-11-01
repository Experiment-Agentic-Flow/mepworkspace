import { IpaddressConfig } from './config/models/ipaddress-config';
import { IpaddressConfigService } from './config/services/ipaddress-config.service';
import { HttpClient } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { Observable, of, from } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  constructor(@Inject(IpaddressConfigService) private env: IpaddressConfig, private http: HttpClient) {}

  public async getUserIp(): Promise<string> {
    const defaultIp = Promise.resolve('0.0.0.0');
    let ipAddress: Promise<string> | Promise<any>;

    await fetch(this.env.ipServiceURI)
      .then(function(response) {
        if (!response.ok) {
          ipAddress = defaultIp;
        }
        ipAddress = response.json();
      })
      .catch(function(error) {
        console.log('An error appeared while requesting the ipAddress..' + error);
        ipAddress = defaultIp;
      });

    return ipAddress;
  }
}
