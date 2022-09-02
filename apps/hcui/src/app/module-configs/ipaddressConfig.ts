import { environment } from '../../environments/environment';
import { IpAddressConfig } from '@hcworkspace/shared/legacy/ipaddress';

export const ipAddressConfig: IpAddressConfig = {
  ipServiceURI: environment.ipServiceURI,
};
