import { System } from '../data-setup/estimates/estimate-setup/systems/system';
import * as CompanySettingsResources from '../resources/company-settings/company-settings.resources.json';
import * as SystemsResources from '../resources/estimates/estimate-setup/systems/systems.resources.json';

export class SystemsHandler {
  constructor() {}

  public GetSystems(industry: string) {
    const systems: System[] = [];

    if (industry === CompanySettingsResources.Electrical) {
      const electricalSystems: string[] = [SystemsResources.BranchWiring];
      for (let e = 0; e < electricalSystems.length; e++) {
        systems.push(new System({ Name: electricalSystems[e] }));
      }
    } else {
      const mechanicalSystems: string[] = [SystemsResources.CondensateDrain, 'SystemsResources.SanitaryWasteUnderGround'];
      for (let m = 0; m < mechanicalSystems.length; m++) {
        systems.push(new System({ Name: mechanicalSystems[m] }));
      }
    }
    console.log('SystemsHandler!!!!!!!!!!!!: ', systems);
    return systems;
  }
}
