import { browser, by, element, $$ } from 'protractor'
import { SystemLevelTables } from '../pageObjects/systemLevelTable';
import { AdminDashboard } from '../pageObjects/adminDashboardPage';
import { DashboardPage } from '../pageObjects/dashboardPage'
import { LoginPage } from '../pageObjects/loginPage';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { Common } from '../utils/common.util';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { WBSCreationWizard } from '../pageObjects/wbsCreationWizardPage';
import { Libraries } from '../pageObjects/librariesPage';
import { CostTypeTable } from '../pageObjects/costTypesTablePage';

const params = browser.params;
const loginPage = new LoginPage();
const systemLevelTables = new SystemLevelTables();
const wbsCreationWizard = new WBSCreationWizard();
const costTypeTable = new CostTypeTable();
const libraries = new Libraries();
const common = new Common();
const dashboardPage = new DashboardPage();
const adminDashboard = new AdminDashboard();
const browserWaitHelper = new BrowserWaitHelper();
const navigationHelper = new NavigationHelper();

const jsonWBSCreationWizard = require('../testData/wbsCreationWizardData.json');
const jsonCostTypesTable = require('../testData/costTypesTableData.json');
const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');

describe('System Level Table', () => {

  it('User should be able to sign in to twine with valid credentials', () => {
    loginPage.login(params.username, params.password);
    browser.driver.navigate().refresh();
    // browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
    // expect(dashboardPage.dashboardHeader.isDisplayed()).toBeTruthy();
  });

  it('Select libraries from left navigation panel to navigate to Cost libraries & System level tables page', () => {
    navigationHelper.navigateToCostLibrariesPage();
  });

  it('Verify that the System level table has four columns and eight default table category rows', () => {
    common.mouseMove(systemLevelTables.tableRow8)
    systemLevelTables.systemLevelTableRows.count().then((count) => {
      expect(count).toBe(8);
    })
    systemLevelTables.verifyTheUXOfsystemLevelTableComponents();
  });

  it('Verify that the System level table has new table button and clicking on it changes to display its selected state', () => {
    common.verifyPrimaryButtonUXInDefaultAndSelectedState(systemLevelTables.newTableButton, "background-color", jsonSystemLevelTable.colourCodeRgb.newTableButtonDefaultState, jsonSystemLevelTable.colourCodeRgba.newTableButtonDefaultState, jsonSystemLevelTable.colourCodeRgb.newTableButtonSelectedState, jsonSystemLevelTable.colourCodeRgba.newTableButtonSelectedState);
  });

  it('Verify that scroll bar appears when the user on-hovers on table menu rows layout ', () => {
    common.mouseMove(systemLevelTables.systemTableScrollBar);
    expect(systemLevelTables.systemTableScrollBar.getCssValue("overflow-y")).toBe(jsonSystemLevelTable.systemLevelTableComponents.onHoverScrollBar);
  });

  it('Verify whether icon changes from collapsed state to expanded state while clicking', () => {
    expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
    systemLevelTables.expandCollapseIcon.first().click();
    expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  });

  it('Verify whether icon changes from expanded state to collapsed state while clicking', () => {
    expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
    systemLevelTables.expandCollapseIcon.first().click();
    expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
  });

  it('Verify that except cost types, work breakdown structures and units rest all grouping rows are disabled ', () => {
    systemLevelTables.verifyDisabledTableGroupHeaders(systemLevelTables.tableRow4, jsonSystemLevelTable.systemLevelTableComponents.disabledRowOpacity);
    systemLevelTables.verifyDisabledTableGroupHeaders(systemLevelTables.tableRow5, jsonSystemLevelTable.systemLevelTableComponents.disabledRowOpacity);
    systemLevelTables.verifyDisabledTableGroupHeaders(systemLevelTables.tableRow6, jsonSystemLevelTable.systemLevelTableComponents.disabledRowOpacity);
    systemLevelTables.verifyDisabledTableGroupHeaders(systemLevelTables.tableRow7, jsonSystemLevelTable.systemLevelTableComponents.disabledRowOpacity);
    systemLevelTables.verifyDisabledTableGroupHeaders(systemLevelTables.tableRow8, jsonSystemLevelTable.systemLevelTableComponents.disabledRowOpacity);
  });

  it('Check whether cost type table submenu is displayed when expanding cost types menu row', () => {
    systemLevelTables.expandCollapseIcon.first().click();
    expect(systemLevelTables.tableRow1Submenu.getText()).toBe(jsonSystemLevelTable.systemLevelTableComponents.costTypeSubmenu);
  });

  it('Click on cost type table to navigate to its respective page', () => {
    systemLevelTables.tableRow1Submenu.click();
    browserWaitHelper.waitForTextToBePresentInElement(costTypeTable.costTypeTextTitle, jsonCostTypesTable.costTypeTable.textTitle);
  });
});