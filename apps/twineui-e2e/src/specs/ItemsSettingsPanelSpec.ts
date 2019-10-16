import { NavigationHelper } from "../utils/navigationHelper.util";
import { Common } from "../utils/common.util";
import { CostLibraryCreationWizard } from "../pageObjects/costLibraryCreationWizard";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { browser } from "protractor";
import { LoginPage } from "../pageObjects/loginPage";
import { Libraries } from "../pageObjects/librariesPage";
import { ItemsAssemblies } from "../pageObjects/itemsAssembliesPage";
import { protractor } from "protractor/built/ptor";
import { MyGlobals } from '../../globals';

const navigationHelper = new NavigationHelper();
const browserWaitHelper = new BrowserWaitHelper();
const common = new Common();
const params = browser.params;
const loginPage = new LoginPage();
const costLibraryCreationWizard = new CostLibraryCreationWizard();
const itemsAssemblies = new ItemsAssemblies();
const jsonItemsPage = require('../testData/itemsAssembliesData.json')
const jsonCommon = require('../testData/commonData.json')
const jsonCostLibraryCreationWizard = require('../testData/costLibraryCreationWizardData.json')
const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json')
const libraries = new Libraries();
const randomText = common.fnRandomChar();
const newItemCode = common.fnRandomChar();

describe("Items page - Settings panel", () => {

  it('User should be able to sign in to twine with valid credentials', () => {
    loginPage.login(params.username, params.password);
  });

  it("User should be able to navigate to cost libraries landing page from dashboard page", () => {
    navigationHelper.navigateToCostLibrariesPage();
  });

  it("Create a new library by adding a cost center through the cost library creation wizards", () => {
    costLibraryCreationWizard.createNewCostLibraryWithWBSandCCChips();
  });

  it('Make sure the user is able to add an item by hitting Add button', () => {
    itemsAssemblies.addButton.click();
    common.borderBottomBlue(itemsAssemblies.itemCodeInputText);
    browser.driver.switchTo().activeElement().sendKeys(newItemCode);
  });

  it("Verify that the settings panel is displayed upon clicking on the gear icon", () => {
    itemsAssemblies.gearIcon.click();
    expect(itemsAssemblies.settingsPanel.isDisplayed()).toBeTruthy();
  });

  /* Pressing spacebar/enter when gear icon has focus should open the settings panel 
     Verify the UX of manage cost center - settings panel
     By default, pencil icon should have tab focus
     Pressing spacebar/enter when pencil icon has focus should change the CL name to display its edit status
     Error state should be retained - settings panel
     Error message for min length has to be displayed only upon tabbing out of the field   */

  it("Verify that UI components of setting panel", () => {
    itemsAssemblies.verifyTheUIComponentsOfSettingsPanel();
  });

  it("Clicking on the pencil icon, should change the Cost Library name to display its edit status", () => {
    itemsAssemblies.settingsPanelEditIcon.click();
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
    itemsAssemblies.settingsPanelCLNameField.click();
  });

  it("Error message for minimum length has to be displayed only upon tabbing out of the CL name field", () => {
    itemsAssemblies.settingsPanelCLNameField.sendKeys(jsonCommon.textBoxInput.singleChar, jsonCommon.textBoxInput.singleChar);
    common.borderBottomBlue(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    common.borderBottomRed(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
    browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.settingsPanelCLNameError, jsonCommon.errorString.minLength3Char);
  });

  it("As soon as the user enters third character into the WBS name field, Error message displayed for minimum length should disappear", () => {
    browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.singleChar);
    common.borderBottomBlue(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
  });

  it("Verify that error message for max length is displayed under cost library name field upon entering more than 100 characters", () => {
    common.clearTextUsingBackspace(itemsAssemblies.settingsPanelCLNameField, 3);
    browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.input101Characters);
    common.borderBottomRed(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
    browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.settingsPanelCLNameError, jsonCommon.errorString.maxLength100char);
  });

  it("Verify that on clearing a 101st character, Error message displayed for max length under cost library name field should disappear", () => {
    common.clearTextUsingBackspace(itemsAssemblies.settingsPanelCLNameField, 1);
    common.borderBottomBlue(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
  });

  it("Verify that cost library name field should accept both alphanumeric and special characters", () => {
    common.clearTextUsingBackspace(itemsAssemblies.settingsPanelCLNameField, 101);
    browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.alphaNumericSpecialChar);
    common.borderBottomBlue(itemsAssemblies.settingsPanelCLNameFieldBorderBottom);
  });

  it("Cost library name field should throw error message when the user tries to save duplicate values", () => {
    common.clearTextUsingBackspace(itemsAssemblies.settingsPanelCLNameField, 33);
    browser.driver.switchTo().activeElement().sendKeys(jsonItemsPage.settingsPanel.defaultCostLibraryName);
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.settingsPanelCLNameError, jsonItemsPage.settingsPanel.clNameFieldDuplicateError);
  });

  it("User should be able to save the updated name after rectifying duplicate error", () => {
    itemsAssemblies.verifyThatEditedCLNameIsSavedAfterRectifyingDuplicateError();
  });

  it("Ensure that Last modified date updates when the user edits cost library name", () => {
    common.verifyRecordedModifiedDate(itemsAssemblies.settingsPanelLastModifiedDate);
  });

  it("Clicking on Cost library sharing toggle will turn on the button indicating its status as Online ", () => {
    itemsAssemblies.settingsPanelCLSharingToggle.click().then(() => {
      browser.sleep(4000);
      expect(itemsAssemblies.settingsPanelCLSharingToggleStatus.getText()).toBe(jsonItemsPage.settingsPanel.costLibrarySharingToggleOnline);
    })
  });

  it("Verify whether change in status is reflected on the cost library tile in libraries page", () => {
    itemsAssemblies.verifyChangeinCostLibraryStatusisReflectedinItemsPage(jsonCostLibrarySectionData.expectedText.clEnableIcon, jsonCostLibrarySectionData.colorCodeRgb.costLibraryTileStatusIndicatorEnable);
  });

  it("Clicking on Cost library sharing toggle again will turn off the button indicating its status as Offline ", () => {
    itemsAssemblies.gearIcon.click().then(() => {
      browser.sleep(5000);
    })
    itemsAssemblies.settingsPanelCLSharingToggle.click();
    browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.settingsPanelCLSharingToggleStatus, jsonItemsPage.settingsPanel.costLibrarySharingToggleOffline);
  });

  it("Verify whether change in status is reflected on the tile in libraries page", () => {
    itemsAssemblies.verifyChangeinCostLibraryStatusisReflectedinItemsPage(jsonCostLibrarySectionData.expectedText.clDisableIcon, jsonCostLibrarySectionData.colorCodeRgb.costLibraryTileStatusIndicatorDisable);
  });

  it('Adding a new cost center from the items page should reflect in settings panel', () => {
    itemsAssemblies.verifyTheUpdationOfNewlyAddedccChipInSettingsPanel();
  });

  it('Verify whether the added cost center is reflected in item row', () => {
    itemsAssemblies.settingsPanelCloseIcon.click();
    itemsAssemblies.itemRowCollapseIcon.click();
    itemsAssemblies.costCategoryDropdown.get(0).click();
    itemsAssemblies.cCDropdownListItem1.click().then(() => {
      expect(itemsAssemblies.costTypeRowLabel.get(0).getText()).toContain(jsonCostLibraryCreationWizard.textInput.ccValidInput1);
    })
  });

  it("User cannot disable multi-dimensional pricing toggle when there are cost centers assigned.", () => {
    itemsAssemblies.gearIcon.click();
    browserWaitHelper.waitForElement(itemsAssemblies.settingsPanelcostCenterChip.get(1));
    common.mouseMove(itemsAssemblies.settingsPanelMultiPricingToggle);
    itemsAssemblies.settingsPanelMultiPricingToggle.click();
    expect(itemsAssemblies.multiPricingDisableConfirmationBox.isDisplayed()).toBeTruthy();
    expect(itemsAssemblies.multiPricingDisableConfirmationBoxTitle.getText()).toBe(jsonItemsPage.confirmationBox.multiDimesionalPricingDisableTitle);
  });

  it("Clicking OK button will close the confirmation box", () => {
    itemsAssemblies.multiPricingDisableConfirmationBoxRemoveOkButton.click();
  });

  it("Clicking on \"x\" icon on a cost center chip should throw a confirmation box", () => {
    common.mouseMove(itemsAssemblies.settingsPanelChipIcon.get(1));
    itemsAssemblies.settingsPanelChipIcon.get(2).click();
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeTruthy();
  });

  it("Verify the UI aspects of cost center remove confirmation box", () => {
    itemsAssemblies.verifyTheUIComponentsOfSettingsPanelConfirmationBox(itemsAssemblies.confirmationBoxTitle, itemsAssemblies.confirmationBoxTextboxLabel, itemsAssemblies.confirmationBoxCancelButton, itemsAssemblies.confirmationBoxTextbox, itemsAssemblies.confirmationBoxRemoveOkButton, jsonItemsPage.confirmationBox.removeCostCenterTitle, jsonItemsPage.confirmationBox.removeTextboxLabel, jsonItemsPage.confirmationBox.cancelButton, jsonItemsPage.confirmationBox.removeButton);
  });

  it("Verify whether the remove button is in disabled state by default", () => {
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonDefault, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonDefault);
  });

  it("Remove button should not be enabled if the user enters some random text", () => {
    browser.driver.switchTo().activeElement().sendKeys(randomText);
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonDefault, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonDefault);
  });

  it("Entering remove text in the text box irrespective of uppercase or lowercase should enable the remove button", () => {
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextSmallLetter);
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonEnabled, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonEnabled);
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextCapLetter);
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonEnabled, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonEnabled);
  });

  it("Hitting remove button should remove the cost center chip", () => {
    itemsAssemblies.confirmationBoxRemoveOkButton.click();
  });

  it("Verify the deleted cost center chip is not displayed in Settings panel and the Chip container", () => {
    itemsAssemblies.retrieveCCChipListFromSettingsPanel();
    itemsAssemblies.retrieveCCChipListFromChipContainer();
    expect(MyGlobals.cCenterChipList).not.toContain(jsonCostLibraryCreationWizard.textInput.ccValidInput1);
    expect(MyGlobals.panelcCenterChipList).not.toContain(jsonCostLibraryCreationWizard.textInput.ccValidInput1);
  });

  it("Clicking on \"x\" icon on the last available cost center chip should throw a confirmation box", () => {
    common.mouseMove(itemsAssemblies.settingsPanelChipIcon.get(1));
    itemsAssemblies.settingsPanelChipIcon.get(1).click();
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeTruthy();
  });

  it("Verify the UI aspects of Reassignment of cost type confirmation box", () => {
    itemsAssemblies.verifyTheUIComponentsOfSettingsPanelConfirmationBox(itemsAssemblies.confirmationBoxTitle, itemsAssemblies.confirmationBoxTextboxLabel, itemsAssemblies.confirmationBoxCancelButton, itemsAssemblies.confirmationBoxTextbox, itemsAssemblies.confirmationBoxRemoveOkButton, jsonItemsPage.confirmationBox.removeLastCostCenterTitle, jsonItemsPage.confirmationBox.removeTextboxLabel, jsonItemsPage.confirmationBox.cancelButton, jsonItemsPage.confirmationBox.okButton);
  });

  it("Verify whether the OK button is in disabled state by default", () => {
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonDefault, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonDefault);
  });

  it("OK button should not be enabled if the user enters some random text", () => {
    itemsAssemblies.confirmationBoxTextbox.sendKeys(randomText);
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonDefault, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonDefault);
  });

  it("Entering remove text in the text box irrespective of uppercase or lowercase should enable the remove button", () => {
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextSmallLetter)
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonEnabled, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonEnabled);
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextCapLetter)
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonEnabled, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonEnabled);
  });

  it("Hitting OK button should remove the cost center chip", () => {
    itemsAssemblies.confirmationBoxRemoveOkButton.click();
  });

  it("Verify the deleted cost center chip is not displayed in cost type tab", () => {
    expect(itemsAssemblies.costTypeRowLabel).not.toContain(jsonCostLibraryCreationWizard.textInput.ccValidInput1);
  });

  it("Enabling multi-dimensional pricing toggle without any existing cost center chips should throw a confirmation box to assign a cost center", () => {
    common.mouseMove(itemsAssemblies.settingsPanelMultiPricingToggle);
    itemsAssemblies.settingsPanelMultiPricingToggle.click().then(() => {
      expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeTruthy();
    })
  });

  it("Verify the UI aspects of Multi-dimensional pricing enable confirmation box", () => {
    itemsAssemblies.verifyTheUIComponentsOfSettingsPanelConfirmationBox(itemsAssemblies.confirmationBoxTitle, itemsAssemblies.confirmationBoxTextboxLabel, itemsAssemblies.confirmationBoxCancelButton, itemsAssemblies.confirmationBoxTextbox, itemsAssemblies.confirmationBoxRemoveOkButton, jsonItemsPage.confirmationBox.multiDimesionalPricingEnableTitle, jsonItemsPage.confirmationBox.multiDimesionalPricingEnableTextboxLabel, jsonItemsPage.confirmationBox.cancelButton, jsonItemsPage.confirmationBox.okButton);
  });

  it("Entering a valid input in the textbox and hitting OK button will add a new cost center", () => {
    itemsAssemblies.confirmationBoxTextbox.click();
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonCostLibraryCreationWizard.textInput.ccValidInput1);
    itemsAssemblies.confirmationBoxRemoveOkButton.click();
  });

  it("Verify whether newly added cost center gets displayed in cost center chip container and settings panel", () => {
    expect(itemsAssemblies.costCenterChips.get(0).isDisplayed()).toBeTruthy();
    common.retrieveStringAndCompareItWithExpected(itemsAssemblies.costCenterChips, jsonCostLibraryCreationWizard.textInput.ccValidInput1);
    expect(itemsAssemblies.settingsPanelcostCenterChip.get(0).isDisplayed()).toBeTruthy();
    common.retrieveStringAndCompareItWithExpected(itemsAssemblies.settingsPanelcostCenterChip, jsonCostLibraryCreationWizard.textInput.ccValidInput1);
  });

  it("Clicking on \"x\" icon on a WBS chip should throw a confirmation box", () => {
    common.mouseMove(itemsAssemblies.settingsPanelWBSChip.first());
    itemsAssemblies.settingsPanelChipIcon.first().click();
    expect(itemsAssemblies.confirmationBox.isDisplayed()).toBeTruthy();
  });

  it("Verify the UI aspects of WBS remove confirmation box", () => {
    itemsAssemblies.verifyTheUIComponentsOfSettingsPanelConfirmationBox(itemsAssemblies.confirmationBoxTitle, itemsAssemblies.confirmationBoxTextboxLabel, itemsAssemblies.confirmationBoxCancelButton, itemsAssemblies.confirmationBoxTextbox, itemsAssemblies.confirmationBoxRemoveOkButton, jsonItemsPage.confirmationBox.removeWBSTitle, jsonItemsPage.confirmationBox.removeTextboxLabel, jsonItemsPage.confirmationBox.cancelButton, jsonItemsPage.confirmationBox.removeButton);
  });

  it("Verify whether the remove button is in disabled state by default", () => {
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonDefault, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonDefault);
  });

  it("Remove button should not be enabled if the user enters some random text", () => {
    browser.driver.switchTo().activeElement().sendKeys(randomText);
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonDefault, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonDefault);
  });

  it("Entering remove text in the text box irrespective of uppercase or lowercase should enable the remove button", () => {
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextSmallLetter)
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonEnabled, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonEnabled);
    common.clearTextFieldAndInputText(itemsAssemblies.confirmationBoxTextbox, jsonItemsPage.confirmationBox.removeTextCapLetter);
    common.retrieveColor(itemsAssemblies.confirmationBoxRemoveOkButton, "background-color", jsonItemsPage.colorCodeRgb.confirmationBoxRemoveOkButtonEnabled, jsonItemsPage.colorCodeRgba.confirmationBoxRemoveOkButtonEnabled);
  });

  it("Hitting remove button should remove the WBS chip", () => {
    itemsAssemblies.confirmationBoxRemoveOkButton.click();
  });

  it("Verify that the settings panel is closed upon clicking on the close icon", () => {
    common.mouseMove(itemsAssemblies.settingsPanelCloseIcon);
    itemsAssemblies.settingsPanelCloseIcon.click();
    browserWaitHelper.waitForInvisibilityOfElement(itemsAssemblies.settingsPanel);
  });
});