import { NavigationHelper } from "../utils/navigationHelper.util";
import { Common } from "../utils/common.util";
import { CostLibraryCreationWizard } from "../pageObjects/costLibraryCreationWizard";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { SystemLevelTables } from '../pageObjects/systemLevelTable';
import { browser, Browser } from "protractor";
import { LoginPage } from "../pageObjects/loginPage";
import { Libraries } from "../pageObjects/librariesPage";
import { ItemsAssemblies } from "../pageObjects/itemsAssembliesPage";
import { WBSCreationWizard } from '../pageObjects/wBSCreationWizardPage';
import { protractor } from "protractor/built/ptor";
import { MyGlobals } from '../../globals';

const navigationHelper = new NavigationHelper();
const browserWaitHelper = new BrowserWaitHelper();
const common = new Common();
const params = browser.params;
const loginPage = new LoginPage();
const systemLevelTables = new SystemLevelTables();
const costLibraryCreationWizard = new CostLibraryCreationWizard();
const itemsAssemblies = new ItemsAssemblies();
const wbsCreationWizard = new WBSCreationWizard();
const jsonItemsPage = require('../testData/itemsAssembliesData.json')
const jsonCommon = require('../testData/commonData.json')
const jsonCostLibraryCreationWizard = require('../testData/costLibraryCreationWizardData.json')
const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json')
const libraries = new Libraries();

describe("Items page - Settings panel", () => {

  it('User should be able to sign in to twine with valid credentials', () => {
    loginPage.login(params.username, params.password);
  });

  it("User should be able to navigate to cost libraries landing page from dashboard page", () => {
    navigationHelper.navigateToCostLibrariesPage();
  });

  it("Create a new WBS and change the status as Online", () => {
    wbsCreationWizard.createWbsAndChangeTheStatusToOnline();
  });

  it("Create a new library by adding a cost center and WBS chip through the cost library creation wizards", () => {
    costLibraryCreationWizard.createNewCostLibraryWithWBSandCCChips();
  });

  it("Verify that the settings panel is displayed upon clicking on the gear icon", () => {
    itemsAssemblies.gearIcon.click();
    browserWaitHelper.waitForElement(itemsAssemblies.settingsPanel);
    expect(itemsAssemblies.settingsPanel.isDisplayed()).toBeTruthy().then(() => {
      itemsAssemblies.settingsPanelCloseIcon.click();
    })
  });

  it("Verify that the settings panel is displayed upon hitting Space key on the gear icon", () => {
    itemsAssemblies.costLibrariesBreadcrumb.sendKeys(protractor.Key.TAB);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
    browserWaitHelper.waitForElement(itemsAssemblies.settingsPanelCloseIcon);
    expect(itemsAssemblies.settingsPanel.isDisplayed()).toBeTruthy().then(() => {
      itemsAssemblies.settingsPanelCloseIcon.click();
    })
  });

  it("Verify that the settings panel is displayed upon hitting Enter key on the gear icon", () => {
    itemsAssemblies.costLibrariesBreadcrumb.sendKeys(protractor.Key.TAB);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    browserWaitHelper.waitForElement(itemsAssemblies.settingsPanel);
    expect(itemsAssemblies.settingsPanel.isDisplayed()).toBeTruthy();
  });

  it('Upon hovering over panel close icon should display tooltip', () => {
    common.mouseMove(itemsAssemblies.settingsPanelCloseIcon);
    expect(itemsAssemblies.settingsPanelCloseIcon.getAttribute("title")).toBe(jsonItemsPage.tooltip.settingsPanelCloseIcon);
  });

  it("Verify that UI components of setting panel", () => {
    itemsAssemblies.verifyTheUIComponentsOfSettingsPanel();
  });

  it('Multi-dimensional pricing toggle should be in enabled state when there is at least one cost center added during CL creation process', () => {
    expect(itemsAssemblies.settingsPanelcostCenterChip.get(0).isDisplayed()).toBeTruthy();
    common.mouseMove(itemsAssemblies.settingsPanelMultiPricingToggleFieldLabel);
    expect(itemsAssemblies.settingsPanelMultiPricingToggleFieldLabel.getText()).toBe(jsonItemsPage.settingsPanel.multiDimesionalPricingToggleEnable);
  });

  it("User cannot disable multi-dimensional pricing toggle when there are cost centers assigned", () => {
    itemsAssemblies.settingsPanelMultiPricingToggle.click();
    expect(itemsAssemblies.multiPricingDisableConfirmationBox.isDisplayed()).toBeTruthy();
    expect(itemsAssemblies.multiPricingDisableConfirmationBoxTitle.getText()).toBe(jsonItemsPage.confirmationBox.multiDimesionalPricingDisableTitle);
    expect(itemsAssemblies.multiPricingDisableConfirmationBoxHintText.getText()).toContain(jsonItemsPage.confirmationBox.multiDimesionalPricingDisableHintText1);
    expect(itemsAssemblies.multiPricingDisableConfirmationBoxHintText.getText()).toContain(jsonItemsPage.confirmationBox.multiDimesionalPricingDisableHintText2);
  });

  it("By default, Ok button should have tab focus", () => {
    common.retrieveColor(itemsAssemblies.multiPricingDisableConfirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonDefault, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonDefault)
  });

  it("Clicking OK button will close the confirmation box", () => {
    itemsAssemblies.multiPricingDisableConfirmationBoxRemoveOkButton.click();
  });

  it("Pressing SPACEBAR key will close the confirmation box", () => {
    itemsAssemblies.settingsPanelMultiPricingToggle.click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
  });

  it("Pressing ENTER key will close the confirmation box", () => {
    itemsAssemblies.settingsPanelMultiPricingToggle.click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
  });

  it("Clicking on the pencil icon, should change the Cost Library name to display its edit status", () => {
    itemsAssemblies.settingsPanelEditIcon.click();
    common.borderBottomBlue(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
  });

  it("Pressing spacebar when pencil icon has focus should change the CL name to display its edit status", () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
    common.borderBottomBlue(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
  });

  it("Pressing enter key when pencil icon has focus should change the CL name to display its edit status", () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    common.borderBottomBlue(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
  });
 
  it("Clicking on the cost library name should change to display its edit status", () => {
    itemsAssemblies.settingsPanelLastModifiedText.click();
    itemsAssemblies.settingsPanelCLNameField.click();
    common.borderBottomBlue(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
  });

  it("Make sure that the changes made to the cost library name via settings panel gets reflected in breadcrumb and cost library tile", () => {
    itemsAssemblies.ensureChangesMadeToCLNameGetsReflectedInBreadcrumbAndCLTile();
  });

  it("Navigate to the cost library name field in the settings panel of the created cost library", () => {
    libraries.newlyCreatedCostLibraryImage.click();
    browserWaitHelper.waitForElement(itemsAssemblies.costLibraryName);
    itemsAssemblies.gearIcon.click();
    itemsAssemblies.settingsPanelEditIcon.click();
  });

  it("Error message for minimum length has to be displayed only upon tabbing out of the CL name field", () => {
    common.clearTextFieldAndInputText(itemsAssemblies.settingsPanelCLNameField, jsonCommon.textBoxInput.doubleChar);
    common.borderBottomBlue(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    common.borderBottomRed(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
    browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.settingsPanelCLNameError, jsonCommon.errorString.minLength3Char);
  });

  it("As soon as the user enters third character into the CL name field, Error message displayed for minimum length should disappear", () => {
    itemsAssemblies.settingsPanelCLNameField.sendKeys(jsonCommon.textBoxInput.singleChar);
    common.borderBottomBlue(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
  });

  it("Verify that error message for max length is displayed under cost library name field upon entering more than 100 characters", () => {
    common.clearTextUsingBackspace(itemsAssemblies.settingsPanelCLNameField, 3);
    browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.input101Characters);
    common.borderBottomRed(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
    browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.settingsPanelCLNameError, jsonCommon.errorString.maxLength100char);
  });

  it("Verify that on clearing the 101st character, Error message displayed for max length under cost library name field should disappear", () => {
    common.clearTextUsingBackspace(itemsAssemblies.settingsPanelCLNameField, 1);
    common.borderBottomBlue(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
  });

  it("Verify that cost library name field should accept both alphanumeric and special characters", () => {
    common.deleteText(itemsAssemblies.settingsPanelCLNameField);
    browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.alphaNumericSpecialChar, protractor.Key.ENTER);
    common.borderBottomBlue(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
  });

  it("Cost library name field should throw error message when the user tries to save duplicate value", () => {
    itemsAssemblies.settingsPanelCLNameField.click();
    common.clearTextFieldAndInputText(itemsAssemblies.settingsPanelCLNameField, jsonItemsPage.settingsPanel.defaultCostLibraryName);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    common.borderBottomRed(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
    browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.settingsPanelCLNameError, jsonItemsPage.settingsPanel.clNameFieldDuplicateError);
  });

  it("Error state should not be retained in settings panel when the user tries to open the panel again after closing", () => {
    itemsAssemblies.settingsPanelCloseIcon.click();
    browser.sleep(3000);
    itemsAssemblies.gearIcon.click();
    browserWaitHelper.waitForElement(itemsAssemblies.settingsPanelWBSChip.get(0));
    expect(itemsAssemblies.settingsPanelCLNameField.getAttribute("title")).toBe(jsonCommon.textBoxInput.alphaNumericSpecialChar);
  });

  it("Error message should not be displayed when the user enters edited Duplicate name", () => {
    itemsAssemblies.verifyTheAcceptanceOfEditedDuplicateNameInClNameField();
  });

  it('By default, Cost library sharing toggle should be in offline state', () => {
    expect(itemsAssemblies.settingsPanelCLSharingToggleStatus.getText()).toBe(jsonItemsPage.settingsPanel.costLibrarySharingToggleOffline);
  });

  it("Clicking on Cost library sharing toggle will turn on the button indicating its status as Online ", () => {
    itemsAssemblies.settingsPanelCLSharingToggle.click().then(() => {
      browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.settingsPanelCLSharingToggleStatus, jsonItemsPage.settingsPanel.costLibrarySharingToggleOnline);
    })
  });

  it("Verify the date modified in settings panel when the user enables library sharing toggle", () => {
    common.verifyRecordedModifiedDate(itemsAssemblies.settingsPanelLastModifiedField);
  });

  it("Pressing spacebar when library sharing toggle has focus should disable the toggle", () => {
    itemsAssemblies.settingsPanelCLSharingToggle.sendKeys(protractor.Key.SPACE);
    browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.settingsPanelCLSharingToggleStatus, jsonItemsPage.settingsPanel.costLibrarySharingToggleOffline);
  });

  it("Pressing spacebar when library sharing toggle has focus should enable the toggle", () => {
    itemsAssemblies.settingsPanelCLSharingToggle.sendKeys(protractor.Key.SPACE);
    browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.settingsPanelCLSharingToggleStatus, jsonItemsPage.settingsPanel.costLibrarySharingToggleOnline);
    browser.sleep(4000);
  });

  it("Pressing enter key when library sharing toggle has focus should disable the toggle", () => {
    itemsAssemblies.settingsPanelCLSharingToggle.sendKeys(protractor.Key.ENTER);
    browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.settingsPanelCLSharingToggleStatus, jsonItemsPage.settingsPanel.costLibrarySharingToggleOffline);
    browser.sleep(4000);
  });

  it("Pressing enter key when library sharing toggle has focus should enable the toggle", () => {
    itemsAssemblies.settingsPanelCLSharingToggle.sendKeys(protractor.Key.ENTER);
    browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.settingsPanelCLSharingToggleStatus, jsonItemsPage.settingsPanel.costLibrarySharingToggleOnline);
  });

  it("Verify whether change in status is reflected on the cost library tile in libraries page", () => {
    itemsAssemblies.verifyChangeinCostLibraryStatusisReflectedinItemsPage(jsonCostLibrarySectionData.expectedText.clEnableIcon, jsonCostLibrarySectionData.colorCodeRgb.costLibraryTileStatusIndicatorEnable);
  });

  it("Clicking on Cost library sharing toggle again will turn off the button indicating its status as Offline ", () => {
    itemsAssemblies.gearIcon.click().then(() => {
      browser.sleep(4000);
      itemsAssemblies.settingsPanelCLSharingToggle.click();
      browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.settingsPanelCLSharingToggleStatus, jsonItemsPage.settingsPanel.costLibrarySharingToggleOffline);
    })
  });

  it("Verify whether change in status is reflected on the cost library tile in libraries page", () => {
    browser.sleep(3000);
    itemsAssemblies.verifyChangeinCostLibraryStatusisReflectedinItemsPage(jsonCostLibrarySectionData.expectedText.clDisableIcon, jsonCostLibrarySectionData.colorCodeRgb.costLibraryTileStatusIndicatorDisable);
  });

  it('Verify whether user is able to add new cost centers from items page', () => {
    itemsAssemblies.verifyUserIsAbleToAddNewCostCentersFromItemsPage();
  });

  it('Ensure settings panel is updated with the new added cost centers', () => {
    itemsAssemblies.ensureSettingsPanelIsUpdatedWithNewlyAddedCC();
  });

  it('Click on ADD BUTTON to add a new item', () => {
    itemsAssemblies.addButton.click().then(() => {
      browser.driver.switchTo().activeElement().sendKeys(common.fnRandomChar(), protractor.Key.ENTER);
      browser.sleep(4000);
    })
  });

  it('Select a cost category and verify whether the cost center / cost category combination is reflected in item row', () => {
    itemsAssemblies.costCategoryDropdown.first().click().then(() => {
      itemsAssemblies.cCDropdownListItem.first().click();
      browser.sleep(3000);
      expect(itemsAssemblies.costTypeRowLabel.get(0).getText()).toContain(jsonCostLibraryCreationWizard.textInput.ccValidInput1);
    })
  });

  it("Verify the date modified in settings panel when the user edits in item row", () => {
    common.retrieveCurrentSystemDate();
    common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
    common.retrieveCurrentSysDateAndAddAMinuteToIt();
    itemsAssemblies.gearIcon.click();
    common.verifyRecordedModifiedDate(itemsAssemblies.settingsPanelLastModifiedField);
  });

  it("Clicking on \"x\" icon on a cost center chip should throw a confirmation box", () => {
    itemsAssemblies.chipRemoveIcon.get(1).click();
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeTruthy();
  });

  it("Pressing spacebar when the remove button of a cc chip has focus should display pop up", () => {
    itemsAssemblies.confirmationBoxCancelButton.click();
    itemsAssemblies.settingsPanelManageCostCenterHintText.click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
  });

  it("Pressing enter key when the remove button of a cost center chip has focus should display pop up", () => {
    itemsAssemblies.confirmationBoxCancelButton.click();
    itemsAssemblies.settingsPanelManageCostCenterHintText.click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
  });

  it("Verify the UI aspects of cost center remove confirmation box", () => {
    itemsAssemblies.verifyTheUIComponentsOfSettingsPanelConfirmationBox(itemsAssemblies.confirmationBoxTitle, itemsAssemblies.confirmationBoxHintText, itemsAssemblies.confirmationBoxTextboxLabel, itemsAssemblies.confirmationBoxCancelButton, itemsAssemblies.confirmationBoxTextbox, itemsAssemblies.confirmationBoxRemoveOkButton, jsonItemsPage.confirmationBox.removeCostCenterTitle, jsonItemsPage.confirmationBox.removeCostCenterHintText, jsonItemsPage.confirmationBox.removeTextboxLabel, jsonItemsPage.confirmationBox.cancelButton, jsonItemsPage.confirmationBox.removeButton);
  });

  it("Ensure that confirmation box disappears upon clicking cancel button", () => {
    itemsAssemblies.confirmationBoxCancelButton.click();
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeFalsy();
  });

  it("Ensure that confirmation box disappears upon hitting ENTER key on cancel button", () => {
    itemsAssemblies.chipRemoveIcon.get(1).click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeFalsy();
  });

  it("Ensure that confirmation box disappears upon hitting SPACEBAR key on cancel button", () => {
    itemsAssemblies.chipRemoveIcon.get(1).click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeFalsy();
  });

  it("Verify whether the OK button is in disabled state by default", () => {
    itemsAssemblies.chipRemoveIcon.get(1).click();
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonDefault, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonDefault);
  });

  it("OK button should not be enabled until the user enters remove", () => {
    browser.driver.switchTo().activeElement().sendKeys(common.fnRandomChar()).then(() => {
      common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonDefault, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonDefault);
    });
  });

  it("Entering remove in the text box irrespective of uppercase or lowercase should enable the remove button", () => {
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextLowerCase);
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonEnabled, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonEnabled);
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextUpperCase);
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonEnabled, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonEnabled);
    browser.sleep(2000);
  });

  it("Pressing enter key after entering remove text should remove the cost center chip", () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    browser.sleep(2000);
  });

  it("Clicking remove button after entering remove text should remove the cost center chip", () => {
    itemsAssemblies.chipRemoveIcon.get(1).click();
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextLowerCase);
    itemsAssemblies.confirmationBoxRemoveOkButton.click();
    browser.sleep(2000);
  });

  it("Pressing enter key after tabbing from the textfield should remove the cost center chip", () => {
    itemsAssemblies.chipRemoveIcon.get(1).click();
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextLowerCase);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.ENTER);
    browser.sleep(2000);
  });

  it("Pressing space key after tabbing from the cancel button should remove the cost center chip", () => {
    itemsAssemblies.chipRemoveIcon.get(1).click();
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextLowerCase);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.SPACE);
    browser.sleep(2000);
  });

  it("Verify a deleted cost center chip is not displayed in Settings panel and the Chip container", () => {
    itemsAssemblies.retrieveCCChipListFromSettingsPanel();
    itemsAssemblies.retrieveCCChipListFromChipContainer();
    expect(MyGlobals.cCenterChipList).not.toContain(jsonCostLibraryCreationWizard.textInput.ccValidInput2);
    expect(MyGlobals.panelcCenterChipList).not.toContain(jsonCostLibraryCreationWizard.textInput.ccValidInput2);
  });

  it("Verify a deleted cost center chip is not displayed in cost type tab", () => {
    expect(itemsAssemblies.costTypeRowLabel).not.toContain(jsonCostLibraryCreationWizard.textInput.ccValidInput2);
  });

  it("Clicking on \"x\" icon on the last available cost center chip should throw a confirmation box", () => {
    itemsAssemblies.chipRemoveIcon.get(1).click();
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeTruthy();
  });

  it("Verify the UI aspects of Reassignment of cost type confirmation box", () => {
    itemsAssemblies.verifyUIAspectsOfReassignmentOfCostTypeConfirmationBox();
  });

  it("Ensure that confirmation box disappears upon hitting cancel button", () => {
    itemsAssemblies.confirmationBoxCancelButton.click();
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeFalsy();
  });

  it("Ensure that confirmation box disappears upon hitting ENTER key on cancel button", () => {
    itemsAssemblies.chipRemoveIcon.get(1).click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeFalsy();
  });

  it("Ensure that confirmation box disappears upon hitting SPACEBAR key on cancel button", () => {
    itemsAssemblies.chipRemoveIcon.get(1).click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeFalsy();
  });

  it("Verify whether the OK button is in disabled state by default", () => {
    itemsAssemblies.chipRemoveIcon.get(1).click();
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonDefault, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonDefault);
  });

  it("OK button should not be enabled if the user enters some random text", () => {
    itemsAssemblies.confirmationBoxTextbox.sendKeys(common.fnRandomChar());
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonDefault, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonDefault);
  });

  it("Entering remove text in the text box irrespective of uppercase or lowercase should enable the remove button", () => {
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextLowerCase);
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonEnabled, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonEnabled);
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextUpperCase);
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonEnabled, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonEnabled);
  });

  it("Pressing enter key should remove the cost center chip", () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    browser.sleep(2000);
  });

  it("Verify the date modified in settings panel when the user adds a Cost center chip", () => {
    itemsAssemblies.settingsPanelMultiPricingToggle.click();
    browser.driver.switchTo().activeElement().sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput1);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    browserWaitHelper.waitForElement(itemsAssemblies.settingsPanelcostCenterChip.get(0));
    common.retrieveCurrentSystemDate();
    common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
    common.retrieveCurrentSysDateAndAddAMinuteToIt();
    common.verifyRecordedModifiedDate(itemsAssemblies.settingsPanelLastModifiedField);
  });

  it("Clicking OK button after entering remove text should remove the cost center chip", () => {
    itemsAssemblies.chipRemoveIcon.get(1).click();
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextLowerCase);
    itemsAssemblies.confirmationBoxRemoveOkButton.click();
  });

  it("Pressing enter key after tabbing from the cancel button should remove the cost center chip", () => {
    itemsAssemblies.settingsPanelMultiPricingToggle.click();
    browser.driver.switchTo().activeElement().sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput1);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    browserWaitHelper.waitForElement(itemsAssemblies.settingsPanelcostCenterChip.get(0));
    itemsAssemblies.chipRemoveIcon.get(1).click();
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextLowerCase);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.ENTER);
  });

  it("Pressing space key after tabbing from the cancel button should remove the cost center chip", () => {
    itemsAssemblies.settingsPanelMultiPricingToggle.click();
    browser.driver.switchTo().activeElement().sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput1);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    browserWaitHelper.waitForElement(itemsAssemblies.settingsPanelcostCenterChip.get(0));
    itemsAssemblies.chipRemoveIcon.get(1).click();
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextLowerCase);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.SPACE);
  });


  it("Verify the deleted cost center chip is not displayed in cost type tab", () => {
    expect(itemsAssemblies.costTypeRowLabel).not.toContain(jsonCostLibraryCreationWizard.textInput.ccValidInput1);
  });

  it('Multi-dimensional pricing toggle should be in disabled state when there are no cost centers', () => {
    browser.sleep(2000);
    expect(itemsAssemblies.settingsPanelMultiPricingToggleFieldLabel.getText()).toBe(jsonItemsPage.settingsPanel.multiDimesionalPricingToggleDisable);
  });

  it("Enabling multi-dimensional pricing toggle without any existing cost center chips should throw a confirmation box to assign a cost center", () => {
    itemsAssemblies.settingsPanelMultiPricingToggle.click().then(() => {
      expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeTruthy();
    })
  });

  it("Verify the UI aspects of Multi-dimensional pricing enable confirmation box", () => {
    itemsAssemblies.verifyUIAspectsOfMultiPricingEnableConfirmationBox();
    expect(itemsAssemblies.multiPricingEnableHintText.get(1).getText()).toBe(jsonItemsPage.confirmationBox.multiDimesionalPricingEnableHintText2);
  });

  it("Ensure that confirmation box disappears upon hitting cancel button", () => {
    itemsAssemblies.confirmationBoxCancelButton.click();
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeFalsy();
  });

  it("Ensure that confirmation box disappears upon hitting ENTER key on cancel button", () => {
    itemsAssemblies.settingsPanelMultiPricingToggle.click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeFalsy();
  });

  it("Ensure that confirmation box disappears upon hitting SPACEBAR key on cancel button", () => {
    itemsAssemblies.settingsPanelMultiPricingToggle.click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.SPACE);
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeFalsy();
  });

  it("Verify that error message thrown doesn't get retained when the confirmation box is displayed again", () => {
    itemsAssemblies.verifyErrorStringDoesNotRetainInConfirmationBox();
  });

  it("Entering a valid input in the textbox and clicking OK button will add a new cost center", () => {
    itemsAssemblies.confirmationBoxTextbox.click();
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonCostLibraryCreationWizard.textInput.ccValidInput1);
    itemsAssemblies.confirmationBoxRemoveOkButton.click();
  });

  it("Ensure that newly added cost center chip is displayed in selected state in the chip container", () => {
    common.retrieveColor(itemsAssemblies.costCenterChips.get(0), "background-color", jsonCostLibraryCreationWizard.colorCodeRgb.selectedChipBgColor, jsonCostLibraryCreationWizard.colorCodeRgba.selectedChipBgColor);
  });

  it("Pressing enter key after entering a cost center name should add a new cost center", () => {
    browser.sleep(2000);
    itemsAssemblies.verifyTheDeletionAndAdditionOfLastCCChipFromSettingsPanel();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
  });

  it("Pressing enter key after tabbing from the cancel button should add a new cost center", () => {
    browser.sleep(2000);
    itemsAssemblies.verifyTheDeletionAndAdditionOfLastCCChipFromSettingsPanel();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.ENTER);
  });

  it("Pressing space key after tabbing from the cancel button should add a new cost center", () => {
    browser.sleep(2000);
    itemsAssemblies.verifyTheDeletionAndAdditionOfLastCCChipFromSettingsPanel();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.SPACE);
  });

  it("Clicking on \"x\" icon on a WBS chip should throw a confirmation box", () => {
    common.mouseMove(itemsAssemblies.settingsPanelWBSChip.first());
    itemsAssemblies.chipRemoveIcon.first().click();
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeTruthy();
  });

  it("Verify the UI aspects of WBS remove confirmation box", () => {
    itemsAssemblies.verifyTheUIComponentsOfSettingsPanelConfirmationBox(itemsAssemblies.confirmationBoxTitle, itemsAssemblies.confirmationBoxHintText, itemsAssemblies.confirmationBoxTextboxLabel, itemsAssemblies.confirmationBoxCancelButton, itemsAssemblies.confirmationBoxTextbox, itemsAssemblies.confirmationBoxRemoveOkButton, jsonItemsPage.confirmationBox.removeWBSTitle, jsonItemsPage.confirmationBox.removeWBSHinttext, jsonItemsPage.confirmationBox.removeTextboxLabel, jsonItemsPage.confirmationBox.cancelButton, jsonItemsPage.confirmationBox.removeButton);
  });

  it("Ensure that confirmation box disappears upon hitting cancel button", () => {
    itemsAssemblies.confirmationBoxCancelButton.click();
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeFalsy();
  });

  it("Ensure that confirmation box disappears upon hitting ENTER key on cancel button", () => {
    itemsAssemblies.chipRemoveIcon.get(0).click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeFalsy();
  });

  it("Ensure that confirmation box disappears upon hitting SPACEBAR key on cancel button", () => {
    itemsAssemblies.chipRemoveIcon.get(0).click();
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeFalsy();
  });

  it("Verify whether the remove button is in disabled state by default", () => {
    itemsAssemblies.chipRemoveIcon.first().click();
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonDefault, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonDefault);
  });

  it("Remove button should not be enabled if the user enters some random text", () => {
    browser.driver.switchTo().activeElement().sendKeys(common.fnRandomChar());
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonDefault, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonDefault);
  });

  it("Entering remove text in the text box irrespective of uppercase or lowercase should enable the remove button", () => {
    itemsAssemblies.confirmationBoxTextbox.click();
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextLowerCase);
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonEnabled, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonEnabled);
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextUpperCase);
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonEnabled, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonEnabled);
  });

  it("Pressing enter key should remove the WBS chip", () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
  });

  it("Verify the date modified in settings panel when the user deletes a WBS chip", () => {
    common.retrieveCurrentSystemDate();
    common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
    common.retrieveCurrentSysDateAndAddAMinuteToIt();
    common.verifyRecordedModifiedDate(itemsAssemblies.settingsPanelLastModifiedField);
  });

  it("Clicking remove button after entering remove text should remove the WBS chip", () => {
    itemsAssemblies.wbsAddIcon.click();
    itemsAssemblies.wbsTextBoxDropdownItem.click();
    browser.sleep(2000);
    itemsAssemblies.chipRemoveIcon.first().click();
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextLowerCase);
    itemsAssemblies.confirmationBoxRemoveOkButton.click();
  });

  it("Pressing enter key after tabbing from the textfield should remove the WBS chip", () => {
    itemsAssemblies.wbsAddIcon.click();
    itemsAssemblies.wbsTextBoxDropdownItem.click();
    browser.sleep(2000);
    itemsAssemblies.chipRemoveIcon.first().click();
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextLowerCase);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.ENTER);
  });

  it("Pressing space key after tabbing from the cancel button should remove the WBS chip", () => {
    itemsAssemblies.wbsAddIcon.click();
    itemsAssemblies.wbsTextBoxDropdownItem.click();
    browser.sleep(2000);
    itemsAssemblies.chipRemoveIcon.first().click();
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextLowerCase);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.SPACE);
  });

  it("Verify the date modified in settings panel when the user adds a WBS chip", () => {
    common.retrieveCurrentSystemDate();
    common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
    common.retrieveCurrentSysDateAndAddAMinuteToIt();
    common.verifyRecordedModifiedDate(itemsAssemblies.settingsPanelLastModifiedField);
  });

  it("Verify a deleted WBS chip is not displayed in Settings panel and the Chip container", () => {
    itemsAssemblies.retrieveCCChipListFromSettingsPanel();
    itemsAssemblies.retrieveWbsChipListFromChipContainer();
    expect(MyGlobals.wbsChipList).not.toContain(MyGlobals.wbsChipName);
    expect(MyGlobals.panelWbsChipList).not.toContain(MyGlobals.wbsChipName);
  });

  it("Verify that the settings panel is closed upon clicking on the close icon", () => {
    common.mouseMove(itemsAssemblies.settingsPanelCloseIcon);
    itemsAssemblies.settingsPanelCloseIcon.click();
    browserWaitHelper.waitForInvisibilityOfElement(itemsAssemblies.settingsPanel);
  });
});