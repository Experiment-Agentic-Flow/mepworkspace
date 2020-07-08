import { System } from "./system";
import { SystemsHandler } from '../../../../handlers/systems-handler';
import * as CompanySettingsResources from '../../../../resources/company-settings/company-settings.resources.json';

export class ElectricalSystems {  

  constructor(electricalSystems?: ElectricalSystems) {
    if (electricalSystems != null) {
      this.Systems = electricalSystems.Systems;
    }
  }

  Systems: System[] = new SystemsHandler().GetSystems(CompanySettingsResources.Electrical);
}
