import { browser, by, element, $$ } from 'protractor'
import { SystemLevelTables } from '../pageObjects/systemLevelTable';
import { AdminDashboard } from '../pageObjects/adminDashboardPage';
import { DashboardPage } from '../pageObjects/dashboardPage'
import { LoginPage } from '../pageObjects/loginPage';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { Common } from '../utils/common.util';


const loginPage = new LoginPage();
const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');
const systemLevelTables = new SystemLevelTables();
const params = browser.params;
const common = new Common();
const dashboardPage = new DashboardPage();
const adminDashboard = new AdminDashboard();
const browserWaitHelper = new BrowserWaitHelper();

describe('System Level Table', () => {

  it('User should be able to sign in to twine with valid credentials', () => {
    loginPage.login(params.username, params.password);
    browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
    expect(dashboardPage.dashboardHeader.isDisplayed()).toBeTruthy();
  });

  it('Select libraries from left navigation panel to navigate to Cost libraries & System level tables page', () => {
    adminDashboard.verifyMenuIconColourInSelectedUnselectedState(systemLevelTables.librariesIconLeftPanelMenu, jsonSystemLevelTable.iconButtonColour.defaultColourIcon);
    systemLevelTables.costLibrariesPageNavigation(); 
  });

  it('Verify that the System level table has four columns and three default table category rows that are enabled', () => {
    browser.actions().mouseMove(systemLevelTables.tableRow3).perform();
    systemLevelTables.systemLevelTableRows.count().then((tableRows) => {
      expect(tableRows).toBe(8);
    })
    systemLevelTables.systemLevelTableComponents();
  });

  it('Verify that the System level table has new table button and clicking on it changes to display its selected state', () => {
    expect(systemLevelTables.newTableButton.isDisplayed()).toBeTruthy();
    common.verifyPrimaryButtonUXInDefaultAndSelectedState(systemLevelTables.newTableButton, jsonSystemLevelTable.iconButtonColour.newTableButtonDefaultColour, jsonSystemLevelTable.iconButtonColour.newTableButtonChangedColour);
  });

  it('Verify that scroll bar appears when the user on-hovers on table menu rows layout ', () => {
    browser.actions().mouseMove(systemLevelTables.systemTableScrollBar).perform();
    expect(systemLevelTables.systemTableScrollBar.isDisplayed()).toBeTruthy();
    expect(systemLevelTables.systemTableScrollBar.getCssValue("overflow-y")).toBe(jsonSystemLevelTable.systemLevelTableComponents.onHoverScrollBar);
  });

  it('Verify whether icon changes from collapsed state to expanded state while clicking', () => {
    expect(systemLevelTables.tableRow1GridIcon.getAttribute("icon")).toBe("common:expand");
    systemLevelTables.tableRow1GridIcon.click();
  });

  it('Verify whether icon changes from expanded state to collapsed state while clicking', () => {
    expect(systemLevelTables.tableRow1GridIcon.getAttribute("pressedicon")).toBe("common:collapse");
    systemLevelTables.tableRow1GridIcon.click();
  });

  it('Verify that except cost types, work breakdown structures and units rest all grouping rows are disabled ', () => {
    systemLevelTables.verifyDisabledTableGroupHeaders(systemLevelTables.tableRow4, jsonSystemLevelTable.systemLevelTableComponents.disabledHeader);
    systemLevelTables.verifyDisabledTableGroupHeaders(systemLevelTables.tableRow5, jsonSystemLevelTable.systemLevelTableComponents.disabledHeader);
    systemLevelTables.verifyDisabledTableGroupHeaders(systemLevelTables.tableRow6, jsonSystemLevelTable.systemLevelTableComponents.disabledHeader);
    systemLevelTables.verifyDisabledTableGroupHeaders(systemLevelTables.tableRow7, jsonSystemLevelTable.systemLevelTableComponents.disabledHeader);
    systemLevelTables.verifyDisabledTableGroupHeaders(systemLevelTables.tableRow8, jsonSystemLevelTable.systemLevelTableComponents.disabledHeader);
  });

  it('Check whether cost type table submenu is displayed when expanding cost types menu row', () => {
    expect(systemLevelTables.tableRow1GridIcon.getAttribute("icon")).toBe("common:expand");
    systemLevelTables.tableRow1GridIcon.click();
    expect(systemLevelTables.tableRow1GridIcon.getAttribute("pressedicon")).toBe("common:collapse");
    expect(systemLevelTables.tableRow1Submenu.isDisplayed()).toBeTruthy();
  });

  it('Click on cost type table to navigate to its respective page', () => {
    systemLevelTables.tableRow1Submenu.click();
    expect(systemLevelTables.costTypesCrumb.isDisplayed()).toBeTruthy();
    expect(systemLevelTables.costTypesCrumb.getText()).toBe(jsonSystemLevelTable.costTypePageHeaders.costTypesHeader);
    expect(systemLevelTables.costTypesHeader.isDisplayed()).toBeTruthy();
    expect(systemLevelTables.costTypesHeader.getText()).toBe(jsonSystemLevelTable.costTypePageHeaders.costTypeTableHeader);
  });
});