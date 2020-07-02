import { environment } from '../../environments/environment';
import { IpAddressConfig } from '@hcworkspace/ipaddress';

export const ipAddressConfig: IpAddressConfig = {
  ipServiceURI: environment.ipServiceURI
};