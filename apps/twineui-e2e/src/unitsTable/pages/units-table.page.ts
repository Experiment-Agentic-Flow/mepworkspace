import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { UnitsTableGlobals } from "../../globals/units-table-globals";

export class UnitsTablePage {
  static timeout = 30000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbUnitsTableName = element(by.id("bcrumb1"));
  unitsNameField = element.all(by.css("div > div:nth-child(2) > div > div:nth-child(1) > div > div > span"));
  unitsAliasesField = element.all(by.css("div > div:nth-child(2) > div > div:nth-child(2) > div > div > span"));

  public async getUnitsTableNameFromTheBreadcrumb(): Promise<string> {
    await browserWaitUntilVisibilityOf(this.bcrumbUnitsTableName, UnitsTablePage.timeout);
    return await this.bcrumbUnitsTableName.getText();
  };

  public async clickBreadcrumb(): Promise<void> {
    await browser.sleep(3000);
    await this.breadcrumb.click();
  };

  public async getUnitsNameList(): Promise<any> {
    await browser.sleep(4000);
    UnitsTableGlobals.unitsNameList = await new Array();
    await this.unitsNameField.each(async (unit) => {
      let unitName = await unit.getAttribute('title');
      await UnitsTableGlobals.unitsNameList.push(unitName.toLocaleLowerCase());
    })
    return await UnitsTableGlobals.unitsNameList.sort();
  };


  public async getUnitsAliasesList(): Promise<any> {
    await browser.sleep(4000);
    UnitsTableGlobals.unitsAliasesList = await new Array();
    await this.unitsAliasesField.each(async (aliases) => {
      let listOfAliases = await aliases.getAttribute('title');
      if (listOfAliases !== '') {
        if(listOfAliases.includes(', ')) {
          let eachAlias = await listOfAliases.split(', ');
          let arrLength = await eachAlias.length;
          for (let i=0; i<arrLength; i++) {
            await UnitsTableGlobals.unitsAliasesList.push(eachAlias[i].toLocaleLowerCase());
          }
        }
        else {
          await UnitsTableGlobals.unitsAliasesList.push(listOfAliases.toLocaleLowerCase());
        }
      }
    })
    return await UnitsTableGlobals.unitsAliasesList.sort();
  };

  public async getUnitsList(): Promise<any> {
    await this.getUnitsNameList();
    await this.getUnitsAliasesList();
    UnitsTableGlobals.unitsList = await UnitsTableGlobals.unitsNameList.concat(UnitsTableGlobals.unitsAliasesList);
    return await UnitsTableGlobals.unitsList.sort();
  };

}