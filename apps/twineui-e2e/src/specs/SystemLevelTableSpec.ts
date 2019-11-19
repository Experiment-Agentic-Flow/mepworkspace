import { browser, protractor } from 'protractor'
import { SystemLevelTables } from '../pageObjects/systemLevelTable';
import { LoginPage } from '../pageObjects/loginPage';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { Common } from '../utils/common.util';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { WBSCreationWizard } from '../pageObjects/wbsCreationWizardPage';
import { Libraries } from '../pageObjects/librariesPage';
import { CostTypeTable } from '../pageObjects/costTypesTablePage';
// import { UnitsTable } from '../pageObjects/unitsTablePage';
import { MyGlobals } from '../../../../apps/twineui-e2e/globals';
import { CostLibraryCreationWizard } from "../pageObjects/costLibraryCreationWizard";
import { ItemsAssemblies } from "../pageObjects/itemsAssembliesPage";

const params = browser.params;
const loginPage = new LoginPage();
const systemLevelTables = new SystemLevelTables();
const wbsCreationWizard = new WBSCreationWizard();
const costTypeTable = new CostTypeTable();
// const unitsTable = new UnitsTable();
const libraries = new Libraries();
const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();
const navigationHelper = new NavigationHelper();
const costLibraryCreationWizard = new CostLibraryCreationWizard();
const itemsAssemblies = new ItemsAssemblies();
const myGlobals = new MyGlobals();

const jsonWBSCreationWizard = require('../testData/wbsCreationWizardData.json');
const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');
// const jsonUnitsTable = require('../testData/unitsTableData.json');

describe('System Level Table', () => {

  it('User should be able to sign in to twine with valid credentials', () => {
    loginPage.login(params.username, params.password);
    browser.driver.navigate().refresh();
  });

  it('Select libraries from left navigation panel to navigate to Cost libraries & System level tables page', () => {
    navigationHelper.navigateToCostLibrariesPage();
  });

  it('Verify that the System level table has four columns and eight default table category rows', () => {
    common.mouseMove(systemLevelTables.unitsRowHeader)
    systemLevelTables.systemLevelTableRows.count().then((count) => {
      expect(count).toBe(3);
    })
    systemLevelTables.verifyTheUXOfsystemLevelTableComponents();
  });

  it('Verify that the System level table has new table button and clicking on it changes to display its selected state', () => {
    systemLevelTables.retrieveString(systemLevelTables.newTableButton, jsonSystemLevelTable.buttonText.newTableButtonText);
    common.verifyPrimaryButtonUXInDefaultAndSelectedState(systemLevelTables.newTableButton, "background-color", jsonSystemLevelTable.colourCodeRgb.newTableButtonDefaultState, jsonSystemLevelTable.colourCodeRgba.newTableButtonDefaultState, jsonSystemLevelTable.colourCodeRgb.newTableButtonSelectedState, jsonSystemLevelTable.colourCodeRgba.newTableButtonSelectedState);
  });

  it('On hover tooltips should be displayed for NEW TABLE button', () => {
    expect(systemLevelTables.newTableButton.getAttribute("title")).toBe(jsonSystemLevelTable.buttonText.newTable)
  });

  it('On hover tooltips should be displayed for WBS dropdown option', () => {
    expect(systemLevelTables.newTableDropDownListItems.getAttribute("title")).toBe(jsonSystemLevelTable.toolTips.wbsDropDownOption)
    systemLevelTables.newTableButton.click();
  });

  it("Verify that clicking on a new table button should open the drop down list if it is closed and close the drop down list if it is open", () => {
    browserWaitHelper.waitForElement(systemLevelTables.newTableButton);
    common.clickOnComboBoxToOpenOrCloseDropDownList(systemLevelTables.newTableButton, systemLevelTables.newTableDropDownList);
  })

  it("Verify that the user is able to get rid of the new table drop down by clicking away from it", () => {
    common.clickAwayFromDropDownListtoCloseDropDownlist(systemLevelTables.newTableButton, systemLevelTables.newTableDropDownList, systemLevelTables.systemLevelTableHeader)
  })

  it("Verify the drop down menu item content", () => {
    systemLevelTables.newTableButton.click();
    systemLevelTables.newTableDropDownListItems.getText().then((text) => {
      expect(text).toBe(jsonSystemLevelTable.dropDownListItems.newTable);
    })
    systemLevelTables.newTableButton.click();
  })

  // it("Verify the drop down menu item\'s content", () => {
  //   common.compareDropDownMenuItemsWithExpectedListItems(systemLevelTables.newTableButton, systemLevelTables.newTableDropDownList, systemLevelTables.newTableDropDownListItems, jsonSystemLevelTable.dropDownListItems.newTable)
  // })

  it("Verify that the user is able to select the new table drop down option through space key", () => {
    systemLevelTables.newTableButton.sendKeys(protractor.Key.SPACE, protractor.Key.TAB, protractor.Key.SPACE)
    browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard2Header, jsonWBSCreationWizard.titles.page2Title);
    wbsCreationWizard.escIcon.click();
  })

  it("Verify that the user is able to select the new table drop down option through enter key", () => {
    systemLevelTables.newTableButton.sendKeys(protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER)
    browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard2Header, jsonWBSCreationWizard.titles.page2Title);
    wbsCreationWizard.escIcon.click();
  })

  it("Verify that the user is able to navigate through the drop-down list items using arrow down key and select an option from the drop down by space key", () => {
    systemLevelTables.newTableButton.sendKeys(protractor.Key.SPACE, protractor.Key.DOWN, protractor.Key.SPACE)
    browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard2Header, jsonWBSCreationWizard.titles.page2Title);
    wbsCreationWizard.escIcon.click();
  })

  it("Verify that the user is able to navigate through the drop-down list items using arrow down key and select an option from the drop down by enter key", () => {
    systemLevelTables.newTableButton.sendKeys(protractor.Key.ENTER, protractor.Key.DOWN, protractor.Key.ENTER)
    browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard2Header, jsonWBSCreationWizard.titles.page2Title);
    wbsCreationWizard.escIcon.click();
  })

  it('Verify that scroll bar appears when the user on-hovers on table menu rows layout ', () => {
    common.mouseMove(systemLevelTables.systemTableScrollBar);
    expect(systemLevelTables.systemTableScrollBar.getCssValue("overflow-y")).toBe(jsonSystemLevelTable.systemLevelTableComponents.onHoverScrollBar);
  });

  it('Verify whether icon changes from expanded state to collapsed state while clicking', () => {
    expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
    systemLevelTables.expandCollapseIcon.first().click();
    expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  });

  it('Verify whether icon changes from collapsed state to expanded state while clicking', () => {
    expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
    systemLevelTables.expandCollapseIcon.first().click();
    expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
  });

  it('Check whether cost type table submenu is displayed when expanding cost types menu row', () => {
    systemLevelTables.expandCollapseIcon.first().click();
    systemLevelTables.retrieveString(systemLevelTables.costTypeTableSubmenu, jsonSystemLevelTable.systemLevelTableComponents.costTypeSubmenu);
  });

  it('Click on cost type table to navigate to its respective page', () => {
    systemLevelTables.costTypeTableSubmenu.click();
    browserWaitHelper.waitForElement(costTypeTable.costTypesBreadCrumb);
  });

  it('On clicking "COST TYPES" breadcrumb, it should take the user to libraries landing page with cost type row under system level table section in expanded state', () => {
    common.clickOnElement(costTypeTable.costTypesBreadCrumb);
    common.mouseMove(systemLevelTables.costTypeTableSubmenu);
    expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  })

  it('Verify whether icon changes from expanded state to collapsed state for WBS on clicking', () => {
    expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
    systemLevelTables.expandCollapseIcon.get(1).click();
    expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  });

  it('Crate a new WBS from system lavel tables', () => {
    wbsCreationWizard.createNewWBS(1);
  })

  it('Select libraries from left navigation panel to navigate to Cost libraries & System level tables page', () => {
    navigationHelper.navigateToCostLibrariesPage();
  });

  it('User should be able to expand the WBS menu by clicking on the WBS expand/collapse icon', () => {
    expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
    systemLevelTables.expandCollapseIcon.get(1).click();
    expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  });

  it('Verify that the created WBS is dispalyed in the system level table under the WBS items', () => {
    common.mouseMove(systemLevelTables.unitsRowHeader)
    systemLevelTables.retrieveString(systemLevelTables.wbsTableNames.last(), MyGlobals.newlyCreatedWBSName);
  })

  it('Name of the user who created the WBS should be populated against the owner column', () => {
    systemLevelTables.retrieveString(systemLevelTables.wbsOwner.last(), params.username);
  })

  it('Verify the created WBS is displayed with Last Modified date', () => {
    common.verifyRecordedModifiedDate(systemLevelTables.wbsLastModified.last());
  })

  it('Multiple menu items can be in expanded state', () => {
    common.mouseMove(systemLevelTables.expandCollapseIcon.first());
    systemLevelTables.expandCollapseIcon.first().click();
    expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
    expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  })

  it('User should be able to collapse system level table menu by clicking on the respective menu header', () => {
    common.mouseMove(systemLevelTables.systemLevelTableRows.get(0));
    systemLevelTables.systemLevelTableRows.get(0).click().then(() => {
      common.mouseMove(systemLevelTables.expandCollapseIcon.get(0));
      expect(systemLevelTables.expandCollapseIcon.get(0).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
    })
  })

  it('User should be able to expand system level table menu by clicking on the respective menu header', () => {
    systemLevelTables.systemLevelTableRows.get(0).click().then(() => {
      expect(systemLevelTables.expandCollapseIcon.get(0).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
      systemLevelTables.expandCollapseIcon.get(0).click();
    })
  })

  it('User should be able to expand system level table menu by clicking on the WBS expand/collapse icon', () => {
    systemLevelTables.expandCollapseIcon.get(0).click();
  });

  it('User should be able to collapse system level table menu by pressing Enter key on the expand/collapse icon', () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER).then(() => {
      expect(systemLevelTables.expandCollapseIcon.get(0).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
    })
  })

  it('User should be able to expand system level table menu by pressing Enter key on the expand/collapse icon', () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER).then(() => {
      expect(systemLevelTables.expandCollapseIcon.get(0).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
    })
  })

  it('User should be able to collapse system level table menu by pressing Space key on the expand/collapse icon', () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE).then(() => {
      expect(systemLevelTables.expandCollapseIcon.get(0).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
    })
  })

  it('User should be able to expand system level table menu by pressing Space key on the expand/collapse icon', () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE).then(() => {
      expect(systemLevelTables.expandCollapseIcon.get(0).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
    })
  })

  it('Clicking on a WBS table listed under WBS menu should take the user to appropriate landing page', () => {
    systemLevelTables.wbsTableNames.last().click();
    expect(wbsCreationWizard.wbsNameBreadcrumb.getText()).toBe(MyGlobals.newlyCreatedWBSName);
  });

  it('Pressing the enter key on the breadcrumb should take the user to the appropriate WBS table listed under WBS menu of system level table', () => {
    wbsCreationWizard.breadcrumb.sendKeys(protractor.Key.ENTER);
    expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  });

  it('Pressing the enter key when a WBS table listed under WBS menu has tab focus should take the user to appropriate landing page', () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(wbsCreationWizard.wbsNameBreadcrumb.getText()).toBe(MyGlobals.newlyCreatedWBSName);
    // });
  });

  it('Pressing the spacebar key on the breadcrumb should take the user to the appropriate WBS table listed under WBS menu of system level table', () => {
    wbsCreationWizard.breadcrumb.sendKeys(protractor.Key.SPACE);
    expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  });

  it('Pressing the space key when a WBS table listed under WBS menu has tab focus should take the user to appropriate landing page', () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
    expect(wbsCreationWizard.wbsNameBreadcrumb.getText()).toBe(MyGlobals.newlyCreatedWBSName);
  })

  it('Clicking on the breadcrumb should take the user to the appropriate WBS table listed under WBS menu of system level table', () => {
    wbsCreationWizard.breadcrumb.click();
    expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  });

  it('Verify that the More Button in WBS submenu is accessible from the System Level Table sections through mouse click', () => {
    systemLevelTables.wbsMoreButton.last().click();
    expect(systemLevelTables.wbsMoreMenu.last().isDisplayed()).toBeTruthy();
    systemLevelTables.wbsMoreButton.last().click();
  })

  it('Verify that the user is able to get rid of the WBS sub menu more menu by clicking away from it', () => {
    common.clickAwayFromDropDownListtoCloseDropDownlist(systemLevelTables.wbsMoreButton.last(), systemLevelTables.wbsMoreMenu.last(), systemLevelTables.systemLevelTableHeader);
  })

  it('By default newly created WBS Table should be in offline mode', () => {
    common.retrieveColor(systemLevelTables.wbsStatus.last(), "background-color", jsonSystemLevelTable.colourCodeRgb.offlineState, jsonSystemLevelTable.colourCodeRgba.offlineState)
    systemLevelTables.retrieveString(systemLevelTables.wbsStatus.last(), jsonSystemLevelTable.statusText.offline)
  });

  it('Clicking on a WBS sub menu should take the user to appropriate landing page', () => {
    systemLevelTables.wbsTableNames.last().click();
    expect(wbsCreationWizard.wbsNameBreadcrumb.getText()).toBe(MyGlobals.newlyCreatedWBSName);
  });

  it('Clicking on the gear icon should open the gear panel', () => {
    wbsCreationWizard.settingsIcon.click();
    expect(wbsCreationWizard.settingsPanel.isDisplayed()).toBeTruthy();
  })

  it('By default wbs table sharing toggle should be in disabled state', () => {
    expect(wbsCreationWizard.wbsStatusText.getText()).toBe(jsonWBSCreationWizard.hintText.offlineStatus);
  })

  it('User should be able to share the WBS Table by clicking on the WBS table sharing toggle from the gear panel', () => {
    wbsCreationWizard.wbsStatusButton.click().then(() => {
      expect(wbsCreationWizard.wbsStatusText.getText()).toBe(jsonWBSCreationWizard.hintText.onlineStatus);
    })
  })

  it('Clicking on the breadcrumb should take the user to the appropriate WBS sub menu listed under WBS menu of system level table', () => {
    wbsCreationWizard.breadcrumb.click();
  });

  it("Changes made in the settings panel should get reflected in the appropriate WBS sub menu of system level tables", () => {
    systemLevelTables.retrieveString(systemLevelTables.wbsStatus.last(), jsonSystemLevelTable.statusText.online)
  })

  it('More button of shared WBS table should have disable table sharing option', () => {
    common.compareDropDownMenuItemsWithExpectedListItems(systemLevelTables.wbsMoreButton.last(), systemLevelTables.wbsMoreMenu.last(), systemLevelTables.wbsMoreMenuListItems, jsonSystemLevelTable.dropDownListItems.sharedTableMoreMenu);
  })

  it('User should be able to disable table sharing by clicking on disable table sharing option', () => {
    systemLevelTables.wbsMoreButton.last().click().then(() => {
      systemLevelTables.wbsMoreMenuTableSharingOption.last().click().then(() => {
        common.retrieveColor(systemLevelTables.wbsStatus.last(), "background-color", jsonSystemLevelTable.colourCodeRgb.offlineState, jsonSystemLevelTable.colourCodeRgba.offlineState)
      })
    })
  })

  it('Clicking on a WBS sub menu should take the user to appropriate landing page', () => {
    systemLevelTables.wbsTableNames.last().click();
    expect(wbsCreationWizard.wbsNameBreadcrumb.getText()).toBe(MyGlobals.newlyCreatedWBSName);
  });

  it('Click on gear icon should open the gear panel', () => {
    wbsCreationWizard.settingsIcon.click();
    expect(wbsCreationWizard.settingsPanel.isDisplayed()).toBeTruthy();
  })

  it('WBS table sharing should be in disabled state in the gear panel', () => {
    expect(wbsCreationWizard.wbsStatusText.getText()).toBe(jsonWBSCreationWizard.hintText.offlineStatus);
  })

  it('Clicking on the breadcrumb should take the user to the appropriate WBS sub menu listed under WBS menu of system level table', () => {
    wbsCreationWizard.breadcrumb.click();
  });

  it('More button of WBS table which is in offline mode should have enable table sharing option', () => {
    common.compareDropDownMenuItemsWithExpectedListItems(systemLevelTables.wbsMoreButton.last(), systemLevelTables.wbsMoreMenu.last(), systemLevelTables.wbsMoreMenuListItems, jsonSystemLevelTable.dropDownListItems.unsharedTableMoreMenu);
  })

  it('User should be able to enable table sharing by clicking on enable table sharing option', () => {
    systemLevelTables.wbsMoreButton.last().click();
    systemLevelTables.wbsMoreMenuTableSharingOption.last().click();
    common.retrieveColor(systemLevelTables.wbsStatus.last(), "background-color", jsonSystemLevelTable.colourCodeRgb.onlineState, jsonSystemLevelTable.colourCodeRgba.onlineState)
  })

  it('More button of shared WBS table should have disable table sharing option', () => {
    common.compareDropDownMenuItemsWithExpectedListItems(systemLevelTables.wbsMoreButton.last(), systemLevelTables.wbsMoreMenu.last(), systemLevelTables.wbsMoreMenuListItems, jsonSystemLevelTable.dropDownListItems.sharedTableMoreMenu);
  })

  it('User should be able to disable WBS Table sharing option by using enter key', () => {
    systemLevelTables.wbsMoreButton.last().click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ENTER)
    common.retrieveColor(systemLevelTables.wbsStatus.last(), "background-color", jsonSystemLevelTable.colourCodeRgb.offlineState, jsonSystemLevelTable.colourCodeRgba.offlineState)
    systemLevelTables.retrieveString(systemLevelTables.wbsStatus.last(), jsonSystemLevelTable.statusText.offline)
  })

  it('Clicking on a WBS sub menu should take the user to appropriate landing page', () => {
    systemLevelTables.wbsTableNames.last().click();
    expect(wbsCreationWizard.wbsNameBreadcrumb.getText()).toBe(MyGlobals.newlyCreatedWBSName);
  });

  it('Clicking on the gear icon should open the gear panel', () => {
    wbsCreationWizard.settingsIcon.click();
    expect(wbsCreationWizard.settingsPanel.isDisplayed()).toBeTruthy();
  })

  it('WBS table sharing should be in disabled state in the gear panel', () => {
    expect(wbsCreationWizard.wbsStatusText.getText()).toBe(jsonWBSCreationWizard.hintText.offlineStatus);
  })

  it('Clicking on the breadcrumb should take the user to the appropriate WBS sub menu listed under WBS menu of system level table', () => {
    wbsCreationWizard.breadcrumb.click();
  });

  it('User should be able to enable WBS Table sharing option by pressing the enter key when enable table sharing option has the tab focus', () => {
    systemLevelTables.wbsMoreButton.last().click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ENTER)
    common.retrieveColor(systemLevelTables.wbsStatus.last(), "background-color", jsonSystemLevelTable.colourCodeRgb.onlineState, jsonSystemLevelTable.colourCodeRgba.onlineState)
  })

  it('Clicking on a WBS sub menu should take the user to appropriate landing page', () => {
    systemLevelTables.wbsTableNames.last().click();
    expect(wbsCreationWizard.wbsNameBreadcrumb.getText()).toBe(MyGlobals.newlyCreatedWBSName);
  });

  it('Clicking on the gear icon should open the gear panel', () => {
    wbsCreationWizard.settingsIcon.click();
    expect(wbsCreationWizard.settingsPanel.isDisplayed()).toBeTruthy();
  })

  it('User should be able to disable WBS table sharing from the gear panel', () => {
    wbsCreationWizard.wbsStatusButton.click();
    expect(wbsCreationWizard.wbsStatusText.getText()).toBe(jsonWBSCreationWizard.hintText.offlineStatus);
  })

  it('Clicking on the breadcrumb should take the user to the appropriate WBS sub menu listed under WBS menu of system level table', () => {
    wbsCreationWizard.breadcrumb.click();
  });

  it('Changes made in the settings panel should get reflected in the appropriate WBS sub menu of system level tables', () => {
    common.retrieveColor(systemLevelTables.wbsStatus.last(), "background-color", jsonSystemLevelTable.colourCodeRgb.offlineState, jsonSystemLevelTable.colourCodeRgba.offlineState)
    systemLevelTables.retrieveString(systemLevelTables.wbsStatus.last(), jsonSystemLevelTable.statusText.offline)
  })

  it('More button of WBS table which is in offline mode should have enable table sharing option', () => {
    common.compareDropDownMenuItemsWithExpectedListItems(systemLevelTables.wbsMoreButton.last(), systemLevelTables.wbsMoreMenu.last(), systemLevelTables.wbsMoreMenuListItems, jsonSystemLevelTable.dropDownListItems.unsharedTableMoreMenu);
  })

  it('User should be able to enable WBS Table sharing option by pressing the spacebar key when enable table sharing option has the tab focus', () => {
    systemLevelTables.wbsMoreButton.last().click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.SPACE);
    common.retrieveColor(systemLevelTables.wbsStatus.last(), "background-color", jsonSystemLevelTable.colourCodeRgb.onlineState, jsonSystemLevelTable.colourCodeRgba.onlineState)
  })

  it('More button of shared WBS table should have disable table sharing option', () => {
    common.mouseMove(systemLevelTables.wbsMoreButton.last());
    common.compareDropDownMenuItemsWithExpectedListItems(systemLevelTables.wbsMoreButton.last(), systemLevelTables.wbsMoreMenu.last(), systemLevelTables.wbsMoreMenuListItems, jsonSystemLevelTable.dropDownListItems.sharedTableMoreMenu);
  })

  it('User should be able to disable WBS Table sharing option by pressing the enter key when disable table sharing option has the tab focus', () => {
    systemLevelTables.wbsMoreButton.last().click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ENTER)
    common.retrieveColor(systemLevelTables.wbsStatus.last(), "background-color", jsonSystemLevelTable.colourCodeRgb.offlineState, jsonSystemLevelTable.colourCodeRgba.offlineState)
    systemLevelTables.retrieveString(systemLevelTables.wbsStatus.last(), jsonSystemLevelTable.statusText.offline)
  })

  it('More button of WBS table which is in offline mode should have enable table sharing option', () => {
    common.compareDropDownMenuItemsWithExpectedListItems(systemLevelTables.wbsMoreButton.last(), systemLevelTables.wbsMoreMenu.last(), systemLevelTables.wbsMoreMenuListItems, jsonSystemLevelTable.dropDownListItems.unsharedTableMoreMenu);
  })

  it('User should be able to enable WBS Table sharing option by clicking enable table sharing option in the system level table', () => {
    systemLevelTables.wbsMoreButton.last().click();
    systemLevelTables.wbsMoreMenuTableSharingOption.last().click();
    common.retrieveColor(systemLevelTables.wbsStatus.last(), "background-color", jsonSystemLevelTable.colourCodeRgb.onlineState, jsonSystemLevelTable.colourCodeRgba.onlineState)
    systemLevelTables.retrieveString(systemLevelTables.wbsStatus.last(), jsonSystemLevelTable.statusText.online)
  })

  it('More button of shared WBS table should have disable table sharing option', () => {
    common.compareDropDownMenuItemsWithExpectedListItems(systemLevelTables.wbsMoreButton.last(), systemLevelTables.wbsMoreMenu.last(), systemLevelTables.wbsMoreMenuListItems, jsonSystemLevelTable.dropDownListItems.sharedTableMoreMenu);
  })

  it('User should be able to disable WBS Table sharing option by pressing the spacebar key when disable table sharing option has the tab focus', () => {
    systemLevelTables.wbsMoreButton.last().click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.SPACE);
    common.retrieveColor(systemLevelTables.wbsStatus.last(), "background-color", jsonSystemLevelTable.colourCodeRgb.offlineState, jsonSystemLevelTable.colourCodeRgba.offlineState)
    systemLevelTables.retrieveString(systemLevelTables.wbsStatus.last(), jsonSystemLevelTable.statusText.offline);
  })

  it('User should be able to expand the Units by clicking on the Units header', () => {
    systemLevelTables.systemLevelTableRows.last().click();
    common.mouseMove(systemLevelTables.unitsTableSubmenu);
    expect(systemLevelTables.expandCollapseIcon.last().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
    systemLevelTables.systemLevelTableRows.last().click();
    expect(systemLevelTables.expandCollapseIcon.last().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
  });

  it('User should be able to expand the Units by keyboard action using Enter key on the Units expand/collapse icon', () => {
    systemLevelTables.expandCollapseIcon.last().sendKeys(protractor.Key.ENTER);
    common.mouseMove(systemLevelTables.unitsTableSubmenu);
    expect(systemLevelTables.expandCollapseIcon.last().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
    systemLevelTables.expandCollapseIcon.last().sendKeys(protractor.Key.ENTER);
    expect(systemLevelTables.expandCollapseIcon.last().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
  });

  it('User should be able to expand the Units by keyboard action using Space key on the Units expand/collapse icon', () => {
    systemLevelTables.expandCollapseIcon.last().sendKeys(protractor.Key.SPACE);
    common.mouseMove(systemLevelTables.unitsTableSubmenu);
    expect(systemLevelTables.expandCollapseIcon.last().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
    systemLevelTables.expandCollapseIcon.last().sendKeys(protractor.Key.SPACE);
    expect(systemLevelTables.expandCollapseIcon.last().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
  });

  it('Verify that the user is able to delete all the existing cost libraries', () => {
    libraries.deleteExistingCostLibraries();
  });

  it('Verify that the user is able to delete all the existing WBS', () => {
    systemLevelTables.wbsRowHeader.click();
    systemLevelTables.deleteExistingWbs();
  })

  it('Crate a new WBS from system lavel tables', () => {
    wbsCreationWizard.createNewWBS(1);
  })

  it('Select libraries from left navigation panel to navigate to Cost libraries & System level tables page', () => {
    navigationHelper.navigateToCostLibrariesPage();
  });

  it('User should be able to expand the WBS menu by clicking on the WBS expand/collapse icon', () => {
    systemLevelTables.expandCollapseIcon.get(1).click();
    expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  });

  it('Verify that the created WBS is dispalyed in the system level table under the WBS items', () => {
    common.mouseMove(systemLevelTables.unitsRowHeader)
    systemLevelTables.retrieveString(systemLevelTables.wbsTableNames.last(), MyGlobals.newlyCreatedWBSName);
  })

  it('User should be able to enable table sharing by clicking on enable table sharing option', () => {
    systemLevelTables.wbsMoreButton.last().click();
    systemLevelTables.wbsMoreMenuTableSharingOption.last().click();
  })

  it("Create a new cost library with newly added WBS Table through the cost library creation wizards", () => {
    costLibraryCreationWizard.createNewCostLibraryWithWBSandCCChips();
  });

  it('Select libraries from left navigation panel to navigate to Cost libraries & System level tables page', () => {
    navigationHelper.navigateToCostLibrariesPage();
  });

  it("Verify that pressing the enter key when new table drop down button has focus should open the drop down list if it is closed and close the dropdown if it is open", () => {
    common.validateKeyboardAccessibilityOfComboBox(libraries.moreButton.last(), protractor.Key.ENTER, systemLevelTables.newTableDropDownList);
  })

  it("Verify that pressing the space key when new table drop down button has focus should open the drop down list if it is closed and close the dropdown if it is open", () => {
    common.validateKeyboardAccessibilityOfComboBox(libraries.moreButton.last(), protractor.Key.SPACE, systemLevelTables.newTableDropDownList);
  })

  it('Verify that user can not delete the associated WBS',()=>{
    systemLevelTables.wbsRowHeader.click();
    systemLevelTables.deleteAssociatedWBS();
  });

  it('Verify that the user is able to delete all the existing cost libraries', () => {
    libraries.deleteExistingCostLibraries();
  });

  it('Verify that the user is able to delete all the existing WBS', () => {
    systemLevelTables.deleteExistingWbs();
  })

  it('Crate a new WBS from system lavel tables', () => {
    wbsCreationWizard.createNewWBS(1);
  })

  it('Select libraries from left navigation panel to navigate to Cost libraries & System level tables page', () => {
    navigationHelper.navigateToCostLibrariesPage();
  });

  it('User should be able to expand the WBS menu by clicking on the WBS expand/collapse icon', () => {
    systemLevelTables.expandCollapseIcon.get(1).click();
    expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  });


  // it('Crate a new WBS from system lavel tables', () => {
  //   wbsCreationWizard.createNewWBS(1);
  // })

  // it('Select libraries from left navigation panel to navigate to Cost libraries & System level tables page', () => {
  //   navigationHelper.navigateToCostLibrariesPage();
  // });

  // it('User should be able to expand the WBS menu by clicking on the WBS expand/collapse icon', () => {
  //   systemLevelTables.expandCollapseIcon.get(1).click();
  //   expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  // });

  // it('Verify that the created WBS is dispalyed in the system level table under the WBS items', () => {
  //   common.mouseMove(systemLevelTables.unitsRowHeader)
  //   systemLevelTables.retrieveString(systemLevelTables.wbsTableNames.last(), MyGlobals.newlyCreatedWBSName);
  // })

  // it('User should be able to enable table sharing by clicking on enable table sharing option', () => {
  //   systemLevelTables.wbsMoreButton.last().click();
  //   systemLevelTables.wbsMoreMenuTableSharingOption.last().click();
  // })

  // it("Create a new cost library with newly added WBS Table through the cost library creation wizards", () => {
  //   costLibraryCreationWizard.createNewCostLibraryWithWBSandCCChips();
  //   browserWaitHelper.waitForElement(itemsAssemblies.wbsChips.first());
  //   itemsAssemblies.wbsChips.first().click();
  // });

  // it('Select libraries from left navigation panel to navigate to Cost libraries & System level tables page', () => {
  //   navigationHelper.navigateToCostLibrariesPage();
  // });
  
  // it('User should be able to expand the WBS menu by clicking on the WBS expand/collapse icon', () => {
  //   systemLevelTables.expandCollapseIcon.get(1).click();
  //   expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  // });

  // it('Verify that the user is able to delete all the existing WBS', () => {
  //     systemLevelTables.deleteExistingWbs();
  // })

  // it('Verify that the user is able to delete all the existing cost libraries', () => {
  //   libraries.deleteExistingCostLibraries();
  // });


  it('Verify the UX of confirmation dialog box in WBS', () => {
    systemLevelTables.wbsMoreButton.last().click();
    common.verifyUXOfConfirmDeleteModal(systemLevelTables.wbsMoreMenuTableDeleteOption.last(), systemLevelTables.confirmationDialogBox, systemLevelTables.dialogBoxTitle, jsonSystemLevelTable.confirmationDialogBox.title, systemLevelTables.deleteInputText, systemLevelTables.dialogBoxDescription, jsonSystemLevelTable.confirmationDialogBox.description, systemLevelTables.typeDeleteLabel, jsonSystemLevelTable.confirmationDialogBox.label, systemLevelTables.deleteButton, systemLevelTables.cancelButton)
  })

  it('Upon clicking cancel, WBS confirmation dialog box should disappear', () => {
    systemLevelTables.cancelButton.click();
  })

  it('Delete button should be enabled only upon typing in a valid text', () => {
    common.verifyDeleteIsEnabledOnlyUponEnteringValidText(systemLevelTables.wbsMoreButton.last(), systemLevelTables.wbsMoreMenuTableDeleteOption.last(), systemLevelTables.deleteButton, systemLevelTables.cancelButton, jsonSystemLevelTable.inputText.Delete, true)
    common.verifyDeleteIsEnabledOnlyUponEnteringValidText(systemLevelTables.wbsMoreButton.last(), systemLevelTables.wbsMoreMenuTableDeleteOption.last(), systemLevelTables.deleteButton, systemLevelTables.cancelButton, jsonSystemLevelTable.inputText.DELETE, true)
  })

  it('Make sure that the delete button is not enabled upon typing something else other than "delete"', () => {
    common.verifyDeleteIsEnabledOnlyUponEnteringValidText(systemLevelTables.wbsMoreButton.last(), systemLevelTables.wbsMoreMenuTableDeleteOption.last(), systemLevelTables.deleteButton, systemLevelTables.cancelButton, jsonSystemLevelTable.buttonText.newTable, false)
  })

  it('Verify that the user is able to delete all the existing WBS', () => {
    systemLevelTables.deleteExistingWbs();
  })

  // it('Check whether units table submenu is displayed when expanding units header', () => {
  //   systemLevelTables.systemLevelTableRows.last().click();
  //   systemLevelTables.retrieveString(systemLevelTables.unitsTableSubmenu, jsonSystemLevelTable.systemLevelTableComponents.unitsSubmenu);
  // });

  // it('Click on Unit table to navigate to its respective page', () => {
  //   systemLevelTables.unitsTableSubmenu.click();
  //   browserWaitHelper.waitForElement(unitsTable.unitsBreadCrumb);
  //   systemLevelTables.retrieveString(unitsTable.unitsBreadCrumb, jsonUnitsTable.unitsTable.crumbTitle);
  //   systemLevelTables.retrieveString(unitsTable.unitsPageHeader, jsonUnitsTable.unitsTable.unitsPageheader);
  // });

  // it('On clicking "UNITS" breadcrumb, it should take the user to system level table and the UNITS section is in expanded state', () => {
  //   common.clickOnElement(unitsTable.unitsBreadCrumb);
  //   expect(systemLevelTables.expandCollapseIcon.last().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  // })
});