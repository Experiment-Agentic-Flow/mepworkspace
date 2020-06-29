import { SystemsPage } from '../../../../../page-models/estimates/estimate-setup/systems/systems.page';
import { System } from '../../../../data-setup/estimates/estimate-setup/systems/system';
import { ItemList } from '../../../../data-setup/estimates/estimate-setup/item-lists/item-list'
import * as CompanySettingsResources from '../../../../resources/company-settings/company-settings.resources.json';

export class SystemsValidation {
  constructor() {
    this.SystemsPage = new SystemsPage();
  }

  SystemsPage: SystemsPage;

  public async System(industry: string, systems: System[]) {
    const countOfAllSystemsFound = await this.SystemsPage.ReturnCountOfAllSystems();
    if (industry === CompanySettingsResources.Electrical) {
      expect(countOfAllSystemsFound).toBe(systems.length);
    } else {
      expect(countOfAllSystemsFound).toBeGreaterThan(systems.length);
    }

    let matchCounter = 0;

    for (let i = 0; i < countOfAllSystemsFound; i++) {
      const systemNameFound = await this.SystemsPage.ReturnSpecificSystemName(i);
      for (let j = 0; j < systems.length; j++) {
        if (systemNameFound === systems[j].Name) {
          matchCounter++;
        }
      }
    }
    expect(matchCounter).toBe(systems.length);
  }

  public async ItemList(industry: string, itemLists: ItemList[]) {    
    const countOfItemListsSelected = await this.SystemsPage.ReturnCountOfAllItemListsSelected();
    console.log('countOfItemListsSelected!!!!!!!!!', countOfItemListsSelected);

    if (industry === CompanySettingsResources.Electrical) {
      expect(countOfItemListsSelected).toBe(itemLists.length);
    } else {
      expect(countOfItemListsSelected).toBeGreaterThan(itemLists.length);
    }

    let matchCounter = 0;

    for (let i = 0; i < countOfItemListsSelected; i++) {
      const systemNameFound = await this.SystemsPage.ReturnSpecificItemListName(i);
      for (let j = 0; j < itemLists.length; j++) {
        if (systemNameFound === itemLists[j].Name) {
          matchCounter++;
        }
      }
    }
    expect(matchCounter).toBe(itemLists.length);

    expect('foo').toBe('bar');
  }  
} // end SystemsValidation
