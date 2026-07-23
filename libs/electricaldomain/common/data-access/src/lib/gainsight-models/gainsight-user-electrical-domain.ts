import { GainsightUser } from '@hcworkspace/shared/platform/gainsight/model';

export class ElectricalDomainGainSightUser extends GainsightUser {
  clientAppName: string | undefined;
  clientAppVersion: string | undefined;
}
