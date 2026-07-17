import { environment } from '../../environments/environment';
import { LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';

export const laborEquipDatabasesConfig: LaborEquipDatabasesConfig = {
  laborEquipDatabasesURI: environment.laborEquipDatabasesURI,
};
