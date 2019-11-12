import { environment } from '../../environments/environment';
import { IpaddressConfig } from '@hcworkspace/ipaddress';

export const ipaddressConfig: IpaddressConfig = {
  ipServiceURI: environment.ipServiceURI
};