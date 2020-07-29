import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { browser } from "protractor";
import { browserWaitUntilVisibilityOf, browserWaitUntilElementIsClickable } from '../../../../../common_e2e_files/utils/browser-wait-helper.util';
import { CostTypeTablePage } from "../../costTypeTable/pages/cost-type-table.page";
import { UnitsTablePage } from "../../unitsTable/pages/units-table.page";

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const unitsTablePage = new UnitsTablePage();

export class NavigateToAnyOfTheSLTUtil {
  static timeout = 60000

  public async navigateToCTT() {
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.costTypeTableSubmenu.click();
    await browserWaitUntilVisibilityOf(costTypeTablePage.moreButton.last(), NavigateToAnyOfTheSLTUtil.timeout);
  };

  public async navigateToUnitsTable() {
    await systemLevelTablePage.expandUnits();
    await browser.executeScript("arguments[0].click();", systemLevelTablePage.unitsTableSubmenu.getWebElement());
    await browserWaitUntilVisibilityOf(unitsTablePage.moreButton.first(), NavigateToAnyOfTheSLTUtil.timeout);
  };

};