import { SystemLevelTablePage } from '../../systemLevelTable/pages/system-level-table.page';
import { browser, element, by } from 'protractor';
import { CostTypeTablePage } from '../../costTypeTable/pages/cost-type-table.page';
import { UnitsTablePage } from '../../unitsTable/pages/units-table.page';
import { browserWaitUntilElementIsClickable, browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { CommonGlobals } from '../../globals/common-global';
import { FormulasPage } from '../../formulaTable/pages/formulas.page';

const systemLevelTablePage = new SystemLevelTablePage();
const costTypeTablePage = new CostTypeTablePage();
const unitsTablePage = new UnitsTablePage();
const formulasPage = new FormulasPage();

export class NavigateToAnyOfTheSLTUtil {
  static timeout = 60000;

  public async navigateToCTT() {
    await systemLevelTablePage.expandCostTypes();
    await browserWaitUntilElementIsClickable(systemLevelTablePage.costTypeTableSubmenu, NavigateToAnyOfTheSLTUtil.timeout);
    await systemLevelTablePage.costTypeTableSubmenu.click();
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, NavigateToAnyOfTheSLTUtil.timeout);
    await browserWaitUntilVisibilityOf(costTypeTablePage.moreButton.last(), NavigateToAnyOfTheSLTUtil.timeout);
  }

  public async navigateToUnitsTable() {
    await systemLevelTablePage.expandUnits();
    await browser.executeScript('arguments[0].click();', systemLevelTablePage.unitsTableSubmenu.getWebElement());
    await browserWaitUntilVisibilityOf(unitsTablePage.moreButton.first(), NavigateToAnyOfTheSLTUtil.timeout);
  }

  public async navigateToSystemWBSByName(systemWBS: string) {
    const wbs = await element(by.css("div[id*='table-name-wbsType'][title='" + systemWBS + "']"));
    await wbs.click();
  }

  public async navigateToFormulasTable() {
    await systemLevelTablePage.expandFormula();
    await browser.executeScript('arguments[0].click();', systemLevelTablePage.formulaTableSubmenu.getWebElement());
    await browserWaitUntilVisibilityOf(formulasPage.systemFormulaRowsInFormulasTable.last(), NavigateToAnyOfTheSLTUtil.timeout);
  }
}
