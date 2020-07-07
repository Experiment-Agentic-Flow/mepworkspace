import { browser } from 'protractor/built';
import { SystemsPage } from '../../../../../page-models/estimates/estimate-setup/systems/systems.page';
import { ItemList } from '../../../../data-setup/estimates/estimate-setup/item-lists/item-list';
import { System } from '../../../../data-setup/estimates/estimate-setup/systems/system';
import * as CompanySettingsResources from '../../../../resources/company-settings/company-settings.resources.json';

export class SystemsValidation {
  constructor() {
    this.SystemsPage = new SystemsPage();
  }

  SystemsPage: SystemsPage;

  public async System(industry: string, systems: System[], systemsNotUsed: System[]) {
    const countOfAllSystemsFound = await this.SystemsPage.ReturnCountOfAllSystems();

    if (industry === CompanySettingsResources.Electrical) {
      expect(countOfAllSystemsFound).toBe(systems.length);
    } else {
      expect(countOfAllSystemsFound).toBeGreaterThan(systems.length);
    }

    let systemMatchCounter = 0;

    for (let i = 0; i < countOfAllSystemsFound; i++) {
      const systemNameFound = await this.SystemsPage.ReturnSpecificSystemName(i);
      for (let j = 0; j < systems.length; j++) {
        if (systemNameFound === systems[j].Name) {
          systemMatchCounter++;
        }
      }
    }
    expect(systemMatchCounter).toBe(systems.length);

    for (let i = 0; i < countOfAllSystemsFound; i++) {
      const systemNameFound = await this.SystemsPage.ReturnSpecificSystemName(i);
      for (let j = 0; j < systemsNotUsed.length; j++) {
        if (systemNameFound === systemsNotUsed[j].Name && industry === CompanySettingsResources.Mechanical) {
          expect(systemsNotUsed[j].Name).toBe('NOT Found for ' + CompanySettingsResources.Mechanical);
        } else if (systemNameFound === systemsNotUsed[j].Name && industry === CompanySettingsResources.Electrical) {
          expect(systemsNotUsed[j].Name).toBe('NOT Found for ' + CompanySettingsResources.Electrical);
        }
      }
    }
  }

  public async ItemList(industry: string, itemLists: ItemList[], itemListsNotUsed: ItemList[]) {
    const countOfItemListsSelected = await this.SystemsPage.ReturnCountOfAllItemListsSelected();
    expect(countOfItemListsSelected).toBe(itemLists.length);

    let itemListMatchCounter = 0;

    for (let i = 0; i < countOfItemListsSelected; i++) {
      const itemListsFound = await this.SystemsPage.ReturnItemListName(i);
      for (let j = 0; j < itemLists.length; j++) {
        if (itemListsFound === itemLists[j].Name) {
          itemListMatchCounter++;
        }
      }
    }

    expect(itemListMatchCounter).toBe(itemLists.length);

    let countOfAllItemLists = await this.SystemsPage.ReturnCountOfAllItemListsInDropdown();

    for (let i = 0; i < countOfAllItemLists; i++) {
      const itemListsFound = await this.SystemsPage.ReturnItemListsInDropdownName(i);
      await browser.sleep(100);
      for (let j = 0; j < itemListsNotUsed.length; j++) {
        await browser.sleep(1000);
        if (itemListsFound === itemListsNotUsed[j].Name && industry === CompanySettingsResources.Mechanical) {
          expect(itemListsNotUsed[j].Name).toBe('NOT Found for ' + CompanySettingsResources.Mechanical);
        } else if (itemListsFound === itemListsNotUsed[j].Name && industry === CompanySettingsResources.Electrical) {
          expect(itemListsNotUsed[j].Name).toBe('NOT Found for ' + CompanySettingsResources.Electrical);
        }
      }
    }
  }
} // end SystemsValidation
