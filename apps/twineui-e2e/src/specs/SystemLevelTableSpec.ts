import { browser, protractor } from 'protractor'
import { SystemLevelTables } from '../pageObjects/systemLevelTable';
import { LoginPage } from '../pageObjects/loginPage';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { Common } from '../utils/common.util';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { WBSCreationWizard } from '../pageObjects/wbsCreationWizardPage';
import { Libraries } from '../pageObjects/librariesPage';
import { CostTypeTable } from '../pageObjects/costTypesTablePage';
import { MyGlobals } from '../../../../apps/twineui-e2e/globals';

const params = browser.params;
const loginPage = new LoginPage();
const systemLevelTables = new SystemLevelTables();
const wbsCreationWizard = new WBSCreationWizard();
const costTypeTable = new CostTypeTable();
const libraries = new Libraries();
const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();
const navigationHelper = new NavigationHelper();
const myGlobals = new MyGlobals();
const jsonWBSCreationWizard = require('../testData/wbsCreationWizardData.json');
const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');

describe('System Level Table', () => {

  it('User should be able to sign in to twine with valid credentials', () => {
    loginPage.login(params.username, params.password);
    browser.driver.navigate().refresh();
  });

  it('Select libraries from left navigation panel to navigate to Cost libraries & System level tables page', () => {
    navigationHelper.navigateToCostLibrariesPage();
  });

  // it('Verify that the System level table has four columns and eight default table category rows', () => {
  //   common.mouseMove(systemLevelTables.subsAndSuppliersRatesRowHeader)
  //   systemLevelTables.systemLevelTableRows.count().then((count) => {
  //     expect(count).toBe(8);
  //   })
  //   systemLevelTables.verifyTheUXOfsystemLevelTableComponents();
  // });

  // it('Verify that the System level table has new table button and clicking on it changes to display its selected state', () => {
  //   systemLevelTables.retrieveString(systemLevelTables.newTableButton, jsonSystemLevelTable.buttonText.newTableButtonText);
  //   common.verifyPrimaryButtonUXInDefaultAndSelectedState(systemLevelTables.newTableButton, "background-color", jsonSystemLevelTable.colourCodeRgb.newTableButtonDefaultState, jsonSystemLevelTable.colourCodeRgba.newTableButtonDefaultState, jsonSystemLevelTable.colourCodeRgb.newTableButtonSelectedState, jsonSystemLevelTable.colourCodeRgba.newTableButtonSelectedState);
  // });

  // it('On hover tooltips should be displayed for NEW TABLE button', () => {
  //   expect(systemLevelTables.newTableButton.getAttribute("title")).toBe(jsonSystemLevelTable.buttonText.newTable)
  // });

  // it('On hover tooltips should be displayed for WBS dropdown option', () => {
  //   expect(systemLevelTables.newTableDropDownListItems.first().getAttribute("title")).toBe(jsonSystemLevelTable.toolTips.wbsDropDownOption)
  //   systemLevelTables.newTableButton.click();
  // });

  // it("Verify that clicking on a new table button should open the drop down list if it is closed and close the drop down list if it is open", () => {
  //   common.clickOnComboBoxToOpenOrCloseDropDownList(systemLevelTables.newTableButton, systemLevelTables.newTableDropDownList);
  // })

  // it("Verify that pressing the enter key when new table drop down button has focus should open the drop down list if it is closed and close the dropdown if it is open", () => {
  //   common.validateKeyboardAccessibilityOfComboBox(libraries.moreButton.last(), protractor.Key.ENTER, systemLevelTables.newTableDropDownList);
  // })

  // it("Verify that pressing the space key when new table drop down button has focus should open the drop down list if it is closed and close the dropdown if it is open", () => {
  //   common.validateKeyboardAccessibilityOfComboBox(libraries.moreButton.last(), protractor.Key.SPACE, systemLevelTables.newTableDropDownList);
  // })

  // it("Verify that the user is able to get rid of the new table drop down by clicking away from it", () => {
  //   common.clickAwayFromDropDownListtoCloseDropDownlist(systemLevelTables.newTableButton, systemLevelTables.newTableDropDownList, systemLevelTables.systemLevelTableHeader)
  // })

  // it("Verify the drop down menu item\'s content", () => {
  //   common.compareDropDownMenuItemsWithExpectedListItems(systemLevelTables.newTableButton, systemLevelTables.newTableDropDownList, systemLevelTables.newTableDropDownListItems, jsonSystemLevelTable.dropDownListItems.newTable)
  // })

  // it("Verify that all the new table drop down options are disabled except WBS option", () => {
  //   systemLevelTables.ensureOptionIsDisabled(systemLevelTables.newTableDropDownListItems.get(1));
  //   systemLevelTables.ensureOptionIsDisabled(systemLevelTables.newTableDropDownListItems.get(2));
  //   systemLevelTables.ensureOptionIsDisabled(systemLevelTables.newTableDropDownListItems.get(3));
  //   systemLevelTables.ensureOptionIsDisabled(systemLevelTables.newTableDropDownListItems.get(4));
  // })

  // it("Verify that the user is able to select the new table drop down option through space key", () => {
  //   systemLevelTables.newTableButton.sendKeys(protractor.Key.SPACE, protractor.Key.TAB, protractor.Key.SPACE)
  //   browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
  //   wbsCreationWizard.escIcon.click();
  // })

  // it("Verify that the user is able to select the new table drop down option through enter key", () => {
  //   systemLevelTables.newTableButton.sendKeys(protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER)
  //   browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
  //   wbsCreationWizard.escIcon.click();
  // })

  // it("Verify that the user is able to navigate through the drop-down list items using arrow down key and select an option from the drop down by space key", () => {
  //   systemLevelTables.newTableButton.sendKeys(protractor.Key.SPACE, protractor.Key.DOWN, protractor.Key.SPACE)
  //   browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
  //   wbsCreationWizard.escIcon.click();
  // })

  // it("Verify that the user is able to navigate through the drop-down list items using arrow down key and select an option from the drop down by enter key", () => {
  //   systemLevelTables.newTableButton.sendKeys(protractor.Key.ENTER, protractor.Key.DOWN, protractor.Key.ENTER)
  //   browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
  //   wbsCreationWizard.escIcon.click();
  // })

  // it('Verify that scroll bar appears when the user on-hovers on table menu rows layout ', () => {
  //   common.mouseMove(systemLevelTables.systemTableScrollBar);
  //   expect(systemLevelTables.systemTableScrollBar.getCssValue("overflow-y")).toBe(jsonSystemLevelTable.systemLevelTableComponents.onHoverScrollBar);
  // });

  // it('Verify whether icon changes from expanded state to collapsed state while clicking', () => {
  //   expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  //   systemLevelTables.expandCollapseIcon.first().click();
  //   expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
  // });

  // it('Verify whether icon changes from collapsed state to expanded state while clicking', () => {
  //   expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
  //   systemLevelTables.expandCollapseIcon.first().click();
  //   expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  // });

  // it('Verify that except cost types, work breakdown structures and units rest all grouping rows are disabled ', () => {
  //   systemLevelTables.verifyDisabledTableGroupHeaders(systemLevelTables.formulasRowHeader, jsonSystemLevelTable.systemLevelTableComponents.disabledRowOpacity);
  //   systemLevelTables.verifyDisabledTableGroupHeaders(systemLevelTables.laborDefinationAndRatesRowHeader, jsonSystemLevelTable.systemLevelTableComponents.disabledRowOpacity);
  //   systemLevelTables.verifyDisabledTableGroupHeaders(systemLevelTables.equipmentDefinitionAndRatesRowHeader, jsonSystemLevelTable.systemLevelTableComponents.disabledRowOpacity);
  //   systemLevelTables.verifyDisabledTableGroupHeaders(systemLevelTables.markupsTaxesAndBondsRowHeader, jsonSystemLevelTable.systemLevelTableComponents.disabledRowOpacity);
  //   systemLevelTables.verifyDisabledTableGroupHeaders(systemLevelTables.subsAndSuppliersRatesRowHeader, jsonSystemLevelTable.systemLevelTableComponents.disabledRowOpacity);
  // });

  // it('Check whether cost type table submenu is displayed when expanding cost types menu row', () => {
  //   systemLevelTables.expandCollapseIcon.first().click();
  //   systemLevelTables.retrieveString(systemLevelTables.costTypeTableSubmenu, jsonSystemLevelTable.systemLevelTableComponents.costTypeSubmenu);
  // });

  // it('Click on cost type table to navigate to its respective page', () => {
  //   systemLevelTables.costTypeTableSubmenu.click();
  //   browserWaitHelper.waitForElement(costTypeTable.costTypeTextTitle);
  // });

  // it('On clicking "COST TYPES" breadcrumb, it should take the user to libraries landing page with cost type row under system level table section in expanded state', () => {
  //   common.clickOnElement(costTypeTable.costTypesBreadCrumb);
  //   common.mouseMove(systemLevelTables.costTypeTableSubmenu);
  //   expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
  // })

  // it('Verify whether icon changes from expanded state to collapsed state for WBS on clicking', () => {
  //   expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  //   systemLevelTables.expandCollapseIcon.get(1).click();
  //   expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
  // });

  it('Crate a new WBS from system lavel tables', () => {
    wbsCreationWizard.createNewWBS();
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
    common.mouseMove(systemLevelTables.unitsRowHeader);
    expect(systemLevelTables.wbsTableNames.last().getText()).toBe(MyGlobals.newlyCreatedWBSName);
  })

  it('Verify that all the created WBS is displayed with more button', () => {
    systemLevelTables.wbsMoreButton.each((item) => {
      common.mouseMove(item);
      expect(item.isDisplayed()).toBeTruthy();
    })
  })

  it('Name of the user who created the WBS should be populated against the owner column', () => {
    systemLevelTables.retrieveString(systemLevelTables.wbsOwner.last(), params.username);
  })

  it('Verify the created WBS is displayed with Last Modified date', () => {
    common.verifyRecordedModifiedDate(systemLevelTables.wbsLastModified.last());
  })

  it('Verify that all the created WBS table is displayed with status', () => {
    systemLevelTables.wbsStatus.each((item) => {
      common.mouseMove(item);
      expect(item.isDisplayed()).toBeTruthy();
    })
  })

  it('Multiple menu items can be in expanded state', () => {
    common.mouseMove(systemLevelTables.expandCollapseIcon.first());
    systemLevelTables.expandCollapseIcon.first().click();
    expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
    expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  })

  it('User should be able to collapse system level table menu by clicking on the respective menu header', () => {
    systemLevelTables.systemLevelTableRows.get(1).click().then(() => {
      expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
    })
  })

  it('User should be able to expand system level table menu by clicking on the respective menu header', () => {
    systemLevelTables.systemLevelTableRows.get(1).click().then(() => {
      expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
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
    systemLevelTables.wbsTableNames.last().sendKeys(protractor.Key.ENTER);
    expect(wbsCreationWizard.wbsNameBreadcrumb.getText()).toBe(MyGlobals.newlyCreatedWBSName);
  })

  it('Pressing the spacebar key on the breadcrumb should take the user to the appropriate WBS table listed under WBS menu of system level table', () => {
    wbsCreationWizard.breadcrumb.sendKeys(protractor.Key.SPACE);
    expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  });

  it('Pressing the space key when a WBS table listed under WBS menu has tab focus should take the user to appropriate landing page', () => {
    systemLevelTables.wbsTableNames.last().sendKeys(protractor.Key.SPACE);
    expect(wbsCreationWizard.wbsNameBreadcrumb.getText()).toBe(MyGlobals.newlyCreatedWBSName);
  })
  
  it('Clicking on the breadcrumb should take the user to the appropriate WBS table listed under WBS menu of system level table', () => {
    wbsCreationWizard.breadcrumb.click();
    expect(systemLevelTables.expandCollapseIcon.get(1).getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
  });

});