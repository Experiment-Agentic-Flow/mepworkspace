import { SystemsPage } from '../../../../../page-models/estimates/estimate-setup/systems/systems.page';
import * as CompanySettingsResources from '../../../../resources/company-settings/company-settings.resources.json';
import * as SystemsResources from '../../../../resources/estimates/estimate-setup/systems/systems.resources.json';
import { MechanicalSystems } from '../../../../data-setup/estimates/estimate-setup/systems/mechanical-systems';
import { System } from '../../../../data-setup/estimates/estimate-setup/systems/system';
import { EventHandler } from '../../../../handlers/event-handler';

export class SystemsValidation {
  constructor() {}

  public async System(industry: string, systems: System[]) {
    const actualCount = await new SystemsPage().ReturnCountOfAllSystems();

    if (industry === CompanySettingsResources.Electrical) { 
      if (expect(actualCount).toEqual(systems.length)) {
        this.verifySystems(systems);
      }
    } else {
      if (expect(actualCount).toBeGreaterThan(systems.length)) {
        this.verifySystems(systems);
      }
    }
  }

  private async verifySystems(systems: System[]) {
    console.log('verifySystems!!!!!!!!!!!!!!!!!!!!!!!!!!');
    for (let i = 0; i < systems.length; i++) {
      let foo = await new SystemsPage().ReturnSpecificSystemName(i);
      console.log('foo!!!!!!!!!!!!!:', foo);
      expect(await new SystemsPage().ReturnSpecificSystemName(i)).toEqual(systems[i].Name);
      //expect(await new SystemsPage().foo(systems[i].Name)).toBe(true);
      // need to fix this - it does not fail
      // also needs compare the index but the actual text
    }
  }
} // end
