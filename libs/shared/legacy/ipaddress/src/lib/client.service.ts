import { IpAddressConfig } from './config/models/ipaddress-config';
import { IpAddressConfigService } from './config/services/ipaddress-config.service';
import { Injectable, Inject } from '@angular/core';
import { WindowToken } from './window';

@Injectable({
  providedIn: 'root',
})
export class ClientService {
  constructor(
    @Inject(IpAddressConfigService) private env: IpAddressConfig,
    @Inject(WindowToken) private window: Window
  ) {}

  public async getUserIp(): Promise<{ ip: string }> {
    const defaultIp = Promise.resolve({ ip: '0.0.0.0' });
    let ipAddress: Promise<string> | Promise<any>;

    await this.window
      .fetch(this.env.ipServiceURI)
      .then(function (response) {
        if (!response.ok) {
          ipAddress = defaultIp;
        } else {
          ipAddress = response.json();
        }
      })
      .catch(function (error) {
        console.log('An error occurred while requesting the ip address..' + error);
        ipAddress = defaultIp;
      });

    return ipAddress;
  }
}
