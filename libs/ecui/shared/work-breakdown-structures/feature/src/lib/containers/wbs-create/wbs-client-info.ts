import { WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

export class WbsClientInfo {
  constructor(
    public clientType: WbsTypeClients,
    public clientId: string,
    public caller: string
  ) {}
}
