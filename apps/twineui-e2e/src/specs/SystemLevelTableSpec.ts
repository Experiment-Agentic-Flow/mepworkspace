import { browser, protractor } from 'protractor'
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
    expect(systemLevelTables.newTableButton.getText()).toBe(jsonSystemLevelTable.buttonText.newTable);
    common.verifyPrimaryButtonUXInDefaultAndSelectedState(systemLevelTables.newTableButton, "background-color", jsonSystemLevelTable.colourCodeRgb.newTableButtonDefaultState, jsonSystemLevelTable.colourCodeRgba.newTableButtonDefaultState, jsonSystemLevelTable.colourCodeRgb.newTableButtonSelectedState, jsonSystemLevelTable.colourCodeRgba.newTableButtonSelectedState);
  });

  it('On hover tooltips should be displayed for NEW TABLE button', () => {
    expect(systemLevelTables.newTableButton.getAttribute("title")).toBe(jsonSystemLevelTable.buttonText.newTable)
  });

  it('On hover tooltips should be displayed for WBS dropdown option', () => {
    expect(systemLevelTables.newTableDropDownListItems.first().getAttribute("title")).toBe(jsonSystemLevelTable.toolTips.wbsDropDownOption)
    systemLevelTables.newTableButton.click();
  });

  it("Verify that clicking on a new table button should open the drop down list if it is closed and close the drop down list if it is open", () => {
    common.clickOnComboBoxToOpenOrCloseDropDownList(systemLevelTables.newTableButton, systemLevelTables.newTableDropDownList);
  })

  it("Verify that pressing the enter key when new table drop down button has focus should open the drop down list if it is closed and close the dropdown if it is open", () => {
    common.validateKeyboardAccessibilityOfComboBox(libraries.moreButton.first(), protractor.Key.ENTER, systemLevelTables.newTableDropDownList);
  })

  it("Verify that pressing the space key when new table drop down button has focus should open the drop down list if it is closed and close the dropdown if it is open", () => {
    common.validateKeyboardAccessibilityOfComboBox(libraries.moreButton.first(), protractor.Key.SPACE, systemLevelTables.newTableDropDownList);
  })

  it("Verify that the user is able to get rid of the new table drop down by clicking away from it", () => {
    common.clickAwayFromDropDownListtoCloseDropDownlist(systemLevelTables.newTableButton, systemLevelTables.newTableDropDownList, systemLevelTables.systemLevelTableHeader)
  })

  it("Verify the drop down menu item\'s content", () => {
    common.compareDropDownMenuItemsWithExpectedListItems(systemLevelTables.newTableButton, systemLevelTables.newTableDropDownList, systemLevelTables.newTableDropDownListItems, jsonSystemLevelTable.dropDownListItems.newTable)
  })

  it("Verify that all the new table drop down options are disabled except WBS option", () => {
    systemLevelTables.ensureOptionIsDisabled(systemLevelTables.newTableDropDownListItems.get(1));
    systemLevelTables.ensureOptionIsDisabled(systemLevelTables.newTableDropDownListItems.get(2));
    systemLevelTables.ensureOptionIsDisabled(systemLevelTables.newTableDropDownListItems.get(3));
    systemLevelTables.ensureOptionIsDisabled(systemLevelTables.newTableDropDownListItems.get(4));
  })

  it("Verify that the user is able to select the new table drop down option through space key", () => {
    systemLevelTables.newTableButton.sendKeys(protractor.Key.SPACE, protractor.Key.TAB, protractor.Key.SPACE)
    browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
    wbsCreationWizard.escIcon.click();
  })

  it("Verify that the user is able to select the new table drop down option through enter key", () => {
    systemLevelTables.newTableButton.sendKeys(protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER)
    browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
    wbsCreationWizard.escIcon.click();
  })

  it("Verify that the user is able to navigate through the drop-down list items using arrow down key and select an option from the drop down by space key", () => {
    systemLevelTables.newTableButton.sendKeys(protractor.Key.SPACE, protractor.Key.DOWN, protractor.Key.SPACE)
    browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
    wbsCreationWizard.escIcon.click();
  })

  it("Verify that the user is able to navigate through the drop-down list items using arrow down key and select an option from the drop down by enter key", () => {
    systemLevelTables.newTableButton.sendKeys(protractor.Key.ENTER, protractor.Key.DOWN, protractor.Key.ENTER)
    browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
    wbsCreationWizard.escIcon.click();
  })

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