import { System } from "./system";
import { SystemsHandler } from '../../../../handlers/systems-handler';
import * as CompanySettingsResources from '../../../../resources/company-settings/company-settings.resources.json';

export class MechanicalSystems {  

  constructor(mechanicalSystems?: MechanicalSystems) {
    if (mechanicalSystems != null) {
      this.Systems = mechanicalSystems.Systems;
    }
  }

  Systems: System[] = new SystemsHandler().GetSystems(CompanySettingsResources.Mechanical);
}
