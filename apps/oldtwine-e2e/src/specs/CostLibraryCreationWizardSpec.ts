import { NavigationHelper } from "../utils/navigationHelper.util";
import { Common } from "../utils/common.util";
import { Libraries } from "../pageObjects/librariesPage";
import { CostLibraryCreationWizard } from "../pageObjects/costLibraryCreationWizard";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { browser } from "protractor";
import { LoginPage } from "../pageObjects/loginPage";
import { protractor } from "protractor/built/ptor";
import { DashboardPage } from "../pageObjects/dashboardPage";
import { MyGlobals } from "../../../../apps/oldtwine-e2e/globals";
import { ItemsAssemblies } from "../pageObjects/itemsAssembliesPage";

const navigationHelper = new NavigationHelper();
const browserWaitHelper = new BrowserWaitHelper();
const common = new Common();
const params = browser.params;
const loginPage = new LoginPage();
const libraries = new Libraries();
const costLibraryCreationWizard = new CostLibraryCreationWizard();
const dashboardPage = new DashboardPage();
const itemsAssemblies = new ItemsAssemblies();

const jsonLogin = require('../testData/loginData.json')
const jsonCostLibraryCreationWizard = require('../testData/costLibraryCreationWizardData.json')
const jsonCommon = require('../testData/commonData.json')
const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');

const newCLName = common.fnRandomChar();

describe("Verify Dashboard Page", () => {

    const wbsChip1 = costLibraryCreationWizard.wbschips.get(0);
    const wbsChipText1 = costLibraryCreationWizard.wbsChipText.get(0);
    const selectedChipBgColour = jsonCostLibraryCreationWizard.colourCode.selectedChipBgColour;
    const deselectedChipBgColour = jsonCostLibraryCreationWizard.colourCode.deselectedChipBgColour;
    const selectedChipTextColour = jsonCostLibraryCreationWizard.colourCode.chipTextSelectedState;
    const deselectedChipTextColour = jsonCostLibraryCreationWizard.colourCode.chipTextDeselectedState;


    it('User should be able to sign in to twine with valid credentials', () => {
        browserWaitHelper.waitForTextToBePresentInElement(loginPage.headerSignin, jsonLogin.title.signIn);
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed()).toBeTruthy();
    });

    it("User should be able to navigate to cost libraries landing page from dashboard page", () => {
        navigationHelper.navigateToCostLibrariesPage();
    })

    it("Verify that clicking on new library button displays the drop down options", () => {
        common.clickOnElement(libraries.newLibraryButton);
        expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that selecting start from scratch from new library drop down list should navigate to cost library creation wizard", () => {
        common.clickOnElement(libraries.startFromScratchOption);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    })

    it("Verify that next button is in enabled state", () => {
        expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeTruthy();
    })

    it("User should be able to close the cost library creation wizard by clicking on Esc button and libraries landing page should be displayed", () => {
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.escText, jsonCommon.buttonText.esc);
        common.clickOnElement(costLibraryCreationWizard.escIcon);
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonSystemLevelTable.systemLevelTableComponents.sectionheader1);
    })

    it("Verify that clicking on new library button displays the drop down options", () => {
        common.clickOnElement(libraries.newLibraryButton);
        expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that selecting start from scratch from new library drop down list should navigate to cost library creation wizard", () => {
        common.clickOnElement(libraries.startFromScratchOption);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    })

    it("User should be able to close the cost library creation wizard by shifting focus to Esc button and hitting ENTER on it", () => {
        costLibraryCreationWizard.escText.sendKeys(protractor.Key.ENTER);
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonSystemLevelTable.systemLevelTableComponents.sectionheader1);
    })

    it("Verify that clicking on new library button displays the drop down options", () => {
        common.clickOnElement(libraries.newLibraryButton);
        expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that selecting start from scratch from new library drop down list should navigate to cost library creation wizard", () => {
        common.clickOnElement(libraries.startFromScratchOption);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    })

    it("User should be able to close the cost library creation wizard by shifting focus to Esc button and hitting SPACE on it", () => {
        costLibraryCreationWizard.escText.sendKeys(protractor.Key.SPACE);
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonSystemLevelTable.systemLevelTableComponents.sectionheader1);
    })

    it("Verify that clicking on new library button displays the drop down options", () => {
        common.clickOnElement(libraries.newLibraryButton);
        expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that selecting start from scratch from new library drop down list should navigate to cost library creation wizard", () => {
        common.clickOnElement(libraries.startFromScratchOption);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    })

    it("Verify the field label of WBS bounding box", () => {
        expect(costLibraryCreationWizard.wbsFieldLabel.getText()).toBe(jsonCostLibraryCreationWizard.fieldLabels.WBS);
    })

    it("Verify that WBS bounding box is populated with all the available WBS tables", () => {
        costLibraryCreationWizard.compareWBSChipListWithAvailableWBSTables();
    })

    it("By default, all the WBS chips should be in de-selected state", () => {
        costLibraryCreationWizard.verifyTheStateOfChips(costLibraryCreationWizard.wbschips, deselectedChipBgColour, costLibraryCreationWizard.wbsChipText, deselectedChipTextColour);
    })

    it("Verify that the user should be able to select a chip by clicking on a chip and the respective chip should change to display its selected state", () => {
        common.clickOnElement(wbsChip1);
        costLibraryCreationWizard.verifyUXOfAChipInSelectedDeselectedState(wbsChip1, selectedChipBgColour, wbsChipText1, selectedChipTextColour)
    })

    it("Verify that the user should be able to de-select a chip by clicking on a chip and the respective chip should change to display its default state", () => {
        common.clickOnElement(wbsChip1);
        costLibraryCreationWizard.verifyUXOfAChipInSelectedDeselectedState(wbsChip1, deselectedChipBgColour, wbsChipText1, deselectedChipTextColour)
    })

    it("Verify that the user should be able to select a chip by pressing enter key when a chip has focus and the respective chip should change to display its selected state", () => {
        wbsChip1.sendKeys(protractor.Key.ENTER);
        costLibraryCreationWizard.verifyUXOfAChipInSelectedDeselectedState(wbsChip1, selectedChipBgColour, wbsChipText1, selectedChipTextColour)
    })

    it("Verify that the user should be able to de-select a chip by pressing enter key when a chip has focus and the respective chip should change to display its default state", () => {
        wbsChip1.sendKeys(protractor.Key.ENTER);
        costLibraryCreationWizard.verifyUXOfAChipInSelectedDeselectedState(wbsChip1, deselectedChipBgColour, wbsChipText1, deselectedChipTextColour)
    })

    it("Verify that the user should be able to select a chip by pressing space-bar key when a chip has focus and the respective chip should change to display its selected state", () => {
        wbsChip1.sendKeys(protractor.Key.SPACE);
        costLibraryCreationWizard.verifyUXOfAChipInSelectedDeselectedState(wbsChip1, selectedChipBgColour, wbsChipText1, selectedChipTextColour)
    })

    it("Verify that the user should be able to de-select a chip by pressing space-bar key when a chip has focus and the respective chip should change to display its default state", () => {
        wbsChip1.sendKeys(protractor.Key.SPACE);
        costLibraryCreationWizard.verifyUXOfAChipInSelectedDeselectedState(wbsChip1, deselectedChipBgColour, wbsChipText1, deselectedChipTextColour)
    })

    it("Verify that the user should be able to select all the available WBS chips by clicking on each one of those", () => {
        costLibraryCreationWizard.eachAndEveryChipShouldBeClickable(costLibraryCreationWizard.wbschips, selectedChipBgColour, costLibraryCreationWizard.wbsChipText, selectedChipTextColour);
    })

    it("Verify that the user should be able to de-select all the selected WBS chips by clicking on each one of the selected chips", () => {
        costLibraryCreationWizard.eachAndEveryChipShouldBeClickable(costLibraryCreationWizard.wbschips, deselectedChipBgColour, costLibraryCreationWizard.wbsChipText, deselectedChipTextColour);
    })

    it("Verify that the user should be able to select all the available WBS chips using ENTER key", () => {
        costLibraryCreationWizard.selectEachAndEveryChipUsingKeyboardAction(costLibraryCreationWizard.wbschips, protractor.Key.ENTER, selectedChipBgColour, costLibraryCreationWizard.wbsChipText, selectedChipTextColour);
    })

    it("Verify that the user should be able to de-select all the selected WBS chips using ENTER key", () => {
        costLibraryCreationWizard.selectEachAndEveryChipUsingKeyboardAction(costLibraryCreationWizard.wbschips, protractor.Key.ENTER, deselectedChipBgColour, costLibraryCreationWizard.wbsChipText, deselectedChipTextColour);
    })

    it("Verify that the user should be able to select all the available WBS chips using SPACEBAR key", () => {
        costLibraryCreationWizard.selectEachAndEveryChipUsingKeyboardAction(costLibraryCreationWizard.wbschips, protractor.Key.SPACE, selectedChipBgColour, costLibraryCreationWizard.wbsChipText, selectedChipTextColour);
    })

    it("Verify that the user should be able to de-select all the selected WBS chips using SPACEBAR key", () => {
        costLibraryCreationWizard.selectEachAndEveryChipUsingKeyboardAction(costLibraryCreationWizard.wbschips, protractor.Key.SPACE, deselectedChipBgColour, costLibraryCreationWizard.wbsChipText, deselectedChipTextColour);
    })

    it("Verify the content of multi-dimensional pricing title and hint text", () => {
        expect(costLibraryCreationWizard.multiPricingTitle.getText()).toBe(jsonCostLibraryCreationWizard.titles.multiPricing);
        expect(costLibraryCreationWizard.multiPricingHintText.getText()).toBe(jsonCostLibraryCreationWizard.hintText.multiPricing);
    })

    it("By default, enable multi-dimensional pricing toggle should be in disabled state", () => {
        costLibraryCreationWizard.toggleButton.getAttribute("ng-reflect-svg-icon").then((value) => {
            expect(value).toBe(jsonCostLibraryCreationWizard.toggleAttributeValue.disabled);
        })
    })

    it("Verify that the user is able to enable multi-pricing toggle by clicking on it", () => {
        common.clickOnElement(costLibraryCreationWizard.toggleButton);
        expect(costLibraryCreationWizard.costCenterTextInput.isDisplayed()).toBeTruthy();
    })

    it("Verify that the next button is disabled once the enable multi-pricing toggle is enabled", () => {
        expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeFalsy();
    })

    it("Verify that the user is able to disable multi-pricing toggle by clicking on it", () => {
        common.clickOnElement(costLibraryCreationWizard.toggleButton);
        costLibraryCreationWizard.toggleButton.getAttribute("ng-reflect-svg-icon").then((value) => {
            expect(value).toBe(jsonCostLibraryCreationWizard.toggleAttributeValue.disabled);
        })
    })

    it("Verify that the next button is enabled once the enable multi-pricing toggle is disabled", () => {
        expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeTruthy();
    })

    it("Verify that the user is able to enable multi-pricing toggle by pressing ENTER key when the toggle is focused", () => {
        costLibraryCreationWizard.wbschips.last().sendKeys(protractor.Key.TAB);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        expect(costLibraryCreationWizard.costCenterTextInput.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to disable multi-pricing toggle by pressing ENTER key when the toggle is focused", () => {
        costLibraryCreationWizard.wbschips.last().sendKeys(protractor.Key.TAB);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        costLibraryCreationWizard.toggleButton.getAttribute("ng-reflect-svg-icon").then((value) => {
            expect(value).toBe(jsonCostLibraryCreationWizard.toggleAttributeValue.disabled);
        })
    })

    it("Verify that the user is able to enable multi-pricing toggle by pressing SPACE key when the toggle is focused", () => {
        costLibraryCreationWizard.wbschips.last().sendKeys(protractor.Key.TAB);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
        expect(costLibraryCreationWizard.costCenterTextInput.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to disable multi-pricing toggle by pressing SPACE key when the toggle is focused", () => {
        costLibraryCreationWizard.wbschips.last().sendKeys(protractor.Key.TAB);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
        costLibraryCreationWizard.toggleButton.getAttribute("ng-reflect-svg-icon").then((value) => {
            expect(value).toBe(jsonCostLibraryCreationWizard.toggleAttributeValue.disabled);
        })
    })

    it("Verify that cost center field changes to display its edit status upon clicking on cost center bounding box", () => {
        common.clickOnElement(costLibraryCreationWizard.toggleButton);
        common.clickOnElement(costLibraryCreationWizard.costCenterTextInput);
        common.borderbottomblue(costLibraryCreationWizard.borderBottomCC);
    })

    it("Verify that cost center field changes to display its edit status upon shifting tab focus to cost center bounding box", () => {
        costLibraryCreationWizard.toggleButton.sendKeys(protractor.Key.TAB);
        common.borderbottomblue(costLibraryCreationWizard.borderBottomCC);
    })

    it("Verify that the error message for mandatory field is displayed under cost center bounding box as soon as the user tabs out of the cost center bounding box without entering value into it", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderbottomred(costLibraryCreationWizard.borderBottomCC);
        expect(costLibraryCreationWizard.costCenterErrorMsg.isDisplayed()).toBeTruthy();
        common.retrieveErrorString(costLibraryCreationWizard.costCenterErrorMsg, jsonCommon.errorString.blankInput);
        expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeFalsy();
    })

    it("As soon as the user starts entering text watermark text should be replaced by appropriate field label", () => {
        costLibraryCreationWizard.costCenterTextInput.sendKeys(jsonCommon.textBoxInput.singleChar);
        expect(costLibraryCreationWizard.costCenterFieldLabel.isDisplayed()).toBeTruthy();
        costLibraryCreationWizard.costCenterFieldLabel.getText().then((text) => {
            expect(text).toBe(jsonCostLibraryCreationWizard.fieldLabels.costCenter);
        })
        costLibraryCreationWizard.costCenterTextInput.sendKeys(protractor.Key.BACK_SPACE);
    })

    it("As soon as the user enters a blank space into the empty cost center bounding box which doesn't atleast one valid chip, error message for blank cost center should be displayed", () => {
        costLibraryCreationWizard.costCenterTextInput.sendKeys(protractor.Key.SPACE);
        common.borderbottomred(costLibraryCreationWizard.borderBottomCC);
        common.retrieveErrorString(costLibraryCreationWizard.costCenterErrorMsg, jsonCostLibraryCreationWizard.errorString.blankCostCenter)
        expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeFalsy();
        costLibraryCreationWizard.costCenterTextInput.sendKeys(protractor.Key.BACK_SPACE);
    })

    it("Error string displayed for blank cost center should disappear as soon as the user enters a character followed by blank space and Add new Cost Center/Location hint text should be displayed", () => {
        costLibraryCreationWizard.costCenterTextInput.sendKeys(jsonCommon.textBoxInput.singleChar);
        common.borderbottomblue(costLibraryCreationWizard.borderBottomCC);
        expect(costLibraryCreationWizard.addNewCCtext.isDisplayed()).toBeTruthy();
        costLibraryCreationWizard.addNewCCtext.getText().then((text) => {
            expect(text).toBe(jsonCostLibraryCreationWizard.hintText.addNewCostCenter)
        })
    })

    it("Verify that the user is able to add new cost center by clicking on the add new cost center hint text", () => {
        common.deleteText(costLibraryCreationWizard.costCenterTextInput);
        costLibraryCreationWizard.costCenterTextInput.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput1);
        common.clickOnElement(costLibraryCreationWizard.addNewCCtext);
        costLibraryCreationWizard.verifyPresenceOfNewlyAddedCostCenterChip(1, 0, jsonCostLibraryCreationWizard.textInput.ccValidInput1);
    })

    it("Verify that the next button is enabled when the user adds atleast one valid cost center chip", () => {
        expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeTruthy();
    })

    it("Verify that the user is able to add new cost center by hitting enter after he/she completes typing text", () => {
        costLibraryCreationWizard.costCenterTextInput.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput2);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        costLibraryCreationWizard.verifyPresenceOfNewlyAddedCostCenterChip(2, 1, jsonCostLibraryCreationWizard.textInput.ccValidInput2);
    })

    it("Verify that the user is able to add multiple cost center chips one-at-a-time", () => {
        costLibraryCreationWizard.addMultipleCostCenterChips();
    })

    it("Verify that the cost center field does not allow duplicate values", () => {
        costLibraryCreationWizard.ensureCCFieldDoesNotAllowDuplicateValues();
    })

    it("Make sure that the duplication error message disappears after clearing the duplicate cost center", () => {
        common.deleteText(costLibraryCreationWizard.costCenterTextInput);
        expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeTruthy();
    })

    it("Verify that the user is able to remove a cost center by clicking on delete icon", () => {
        costLibraryCreationWizard.retrieveCostCenterCountBeforeDeletion();
        costLibraryCreationWizard.removeACostCenter(jsonCostLibraryCreationWizard.textInput.ccValidInput4);
        costLibraryCreationWizard.retrieveCostCenterCountAfterDeletion();
    })

    it("Make sure that the chip count is decremented by 1 after deletion", () => {
        expect(MyGlobals.ccCountAfterDeletion).toEqual(MyGlobals.ccCountBeforeDeletion - 1);
    })

    it("Verify that the user is able to remove a cost centerby hitting ENTER key when respective delete icon has focus", () => {
        costLibraryCreationWizard.retrieveCostCenterCountBeforeDeletion();
        costLibraryCreationWizard.removeCostCenterUsingKeyboardAction(protractor.Key.ENTER);
        costLibraryCreationWizard.retrieveCostCenterCountAfterDeletion();
    })

    it("Make sure that the chip count is decremented by 1 after deletion", () => {
        expect(MyGlobals.ccCountAfterDeletion).toEqual(MyGlobals.ccCountBeforeDeletion - 1);
    })

    it("Verify that the user is able to remove a cost centerby hitting SPACE key when respective delete icon has focus", () => {
        costLibraryCreationWizard.retrieveCostCenterCountBeforeDeletion();
        costLibraryCreationWizard.removeCostCenterUsingKeyboardAction(protractor.Key.SPACE);
        costLibraryCreationWizard.retrieveCostCenterCountAfterDeletion();
    })

    it("Make sure that the chip count is decremented by 1 after deletion", () => {
        expect(MyGlobals.ccCountAfterDeletion).toEqual(MyGlobals.ccCountBeforeDeletion - 1);
    })

    it("Cost center field should not throw any error message for maxlength upto 50 characters", () => {
        costLibraryCreationWizard.costCenterTextInput.sendKeys(jsonCommon.textBoxInput.input50Characters);
        common.borderbottomblue(costLibraryCreationWizard.borderBottomCC);
        expect(costLibraryCreationWizard.addNewCCtext.isDisplayed()).toBeTruthy();
    })

    it("As soon as the user enters 51st character maxlength error message has to be displayed", () => {
        costLibraryCreationWizard.costCenterTextInput.sendKeys(jsonCommon.textBoxInput.singleChar);
        common.borderbottomred(costLibraryCreationWizard.borderBottomCC);
        expect(costLibraryCreationWizard.costCenterErrorMsg.isDisplayed()).toBeTruthy();
        common.retrieveErrorString(costLibraryCreationWizard.costCenterErrorMsg, jsonCostLibraryCreationWizard.errorString.maxLength);
        expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeFalsy();
    })

    it("User should not be able to add a cost center with lengthy name which has more than 50 characters", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        costLibraryCreationWizard.ensureCCAllowsOnly50Characters(jsonCommon.textBoxInput.input51Characters);
    })

    it("Make sure that single clicking on a cost center chip doesn't change to display its filtered state", () => {
        costLibraryCreationWizard.costCenterChips.first().click();
        expect(costLibraryCreationWizard.costCenterChips.first().getCssValue("background-color")).toBe(jsonCostLibraryCreationWizard.colourCode.deselectedChipBgColour);
    })

    it("Double clicking on a cost center chip should change to display its edit state", () => {
        browser.actions().doubleClick(costLibraryCreationWizard.costCenterChips.first()).perform();
        expect(costLibraryCreationWizard.costCenterInEditState.isDisplayed()).toBeTruthy();
    })

    it("Hitting enter after editing the cost center chip should save the changes", () => {
        browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.singleChar);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        costLibraryCreationWizard.ensureChangesAreSavedToCostCenterChip(jsonCostLibraryCreationWizard.textInput.editedCC);
    })

    it("Upon editing the cost center chips, duplicate cost center names should not be allowed", () => {
        costLibraryCreationWizard.ensureDuplicateCCIsNotAllowedUponEditing();
    })

    it("Upon editing a cost center field it should accept only 50 characters", () => {
        costLibraryCreationWizard.ensureCCAcceptsOnly50CharacUponEditing();
    })

    it("User should not be able to add a cost center with lengthy name which has more than 50 characters while editing an existing cost center chip", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        costLibraryCreationWizard.ensureCCAllowsOnly50Characters(jsonCommon.textBoxInput.input51Characters);
    })

    it("User should be able to delete a edited cost center chip", () => {
        costLibraryCreationWizard.retrieveCostCenterCountBeforeDeletion();
        costLibraryCreationWizard.removeCostCenterUsingKeyboardAction(protractor.Key.ENTER);
        costLibraryCreationWizard.retrieveCostCenterCountAfterDeletion();
    })

    it("Make sure that the chip count is decremented by 1 after deletion", () => {
        expect(MyGlobals.ccCountAfterDeletion).toEqual(MyGlobals.ccCountBeforeDeletion - 1);
    })

    it("Make sure that the user is able to remove a cost center chip by clearing the cost center's text", () => {
        costLibraryCreationWizard.retrieveCostCenterCountBeforeDeletion();
        browser.actions().doubleClick(costLibraryCreationWizard.costCenterChips.first()).perform();
        browser.sleep(2000);
        common.clearTextUsingBackspace(51);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        costLibraryCreationWizard.retrieveCostCenterCountAfterDeletion();
    })

    it("Make sure that the chip count is decremented by 1 after deletion", () => {
        expect(MyGlobals.ccCountAfterDeletion).toEqual(MyGlobals.ccCountBeforeDeletion - 1);
    })

    it("Make sure that the next button is disabled after removing the last available cost center chip", () => {
        expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeFalsy();
        browser.sleep(5000);
    })

    it("Make sure that the error message for mandatory field is displayed after removing the last available cost center chip from cost center bounding box", () => {
        common.borderbottomred(costLibraryCreationWizard.borderBottomCC);
        common.retrieveErrorString(costLibraryCreationWizard.costCenterErrorMsg, jsonCommon.errorString.blankInput);
    })

    it("Add a new cost center chip in order to enable the next button", () => {
        costLibraryCreationWizard.addNewCostCenterChip(jsonCostLibraryCreationWizard.textInput.ccValidInput1, 1, 0)
    })

    it("Verify that the user is able to navigate to wizard 2 by clicking on next button", () => {
        costLibraryCreationWizard.clickOnNextButton();
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard2Header, jsonCostLibraryCreationWizard.titles.page2Title);
    })

    it("Verify the field label of cost library name textbox", () => {
        expect(costLibraryCreationWizard.clNameFieldLabel.getText()).toBe(jsonCostLibraryCreationWizard.fieldLabels.clName);
    })

    it("Verify that once wizard 2 is loaded, Cost library name field should have a default cost library name", () => {
        expect(costLibraryCreationWizard.clNameInputText.getAttribute("ng-reflect-model")).toBe(jsonCostLibraryCreationWizard.textInput.defaultCLName);
    })

    it("Verify that work in form view and work in grid view should be displayed with radio button for each of those", () => {
        expect(costLibraryCreationWizard.formViewRadioButton.isDisplayed()).toBeTruthy();
        expect(costLibraryCreationWizard.gridViewRadioButton.isDisplayed()).toBeTruthy();
    })

    it("By default, Work in form view should be selected", () => {
        expect(costLibraryCreationWizard.formViewRadioButton.getAttribute("svgicon")).toBe(jsonCostLibraryCreationWizard.radioButtonAttributeValue.selected);
    })

    it("Verify that the cost library name field should change to display its edit status when it has cursor focus", () => {
        costLibraryCreationWizard.escText.sendKeys(protractor.Key.TAB);
        common.borderbottomblue(costLibraryCreationWizard.clNameBorderBottom);
    })

    it("Verify the content of the watermark text", () => {
        expect(costLibraryCreationWizard.clNameInputText.getAttribute("placeholder")).toBe(jsonCostLibraryCreationWizard.fieldLabels.clName)
    })

    it("On entering a single character into cost library name field, Error message for minimum length has to be displayed", () => {
        common.deleteText(costLibraryCreationWizard.clNameInputText);
        costLibraryCreationWizard.clNameInputText.sendKeys(jsonCommon.textBoxInput.singleChar);
        common.borderbottomred(costLibraryCreationWizard.clNameBorderBottom);
        common.retrieveErrorString(costLibraryCreationWizard.clNameErrorMsg, jsonCommon.errorString.minLength3Char);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    })

    it("Verify that error message thrown for minimum length is retained under cost library name field until user enters third character", () => {
        costLibraryCreationWizard.clNameInputText.sendKeys(jsonCommon.textBoxInput.singleChar);
        common.borderbottomred(costLibraryCreationWizard.clNameBorderBottom);
        common.retrieveErrorString(costLibraryCreationWizard.clNameErrorMsg, jsonCommon.errorString.minLength3Char);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    })

    it("As soon as the user enters third character into the cost library name field, Error message displayed for minimum length should disappear", () => {
        costLibraryCreationWizard.clNameInputText.sendKeys(jsonCommon.textBoxInput.singleChar);
        common.borderbottomblue(costLibraryCreationWizard.clNameBorderBottom);
    })

    it("Verify that by clearing the cost library name, no error message should be displayed", () => {
        common.deleteText(costLibraryCreationWizard.clNameInputText);
        common.borderbottomblue(costLibraryCreationWizard.clNameBorderBottom);
    })

    it("On entering a single character with two leading spaces into cost library name field should throw error message for minimum length under cost library name field", () => {
        pending(' to be implemented');
        costLibraryCreationWizard.clNameInputText.sendKeys(jsonCommon.textBoxInput.singleCharWithTwoLeadingSpaces);
        common.borderbottomred(costLibraryCreationWizard.clNameBorderBottom);
        common.retrieveErrorString(costLibraryCreationWizard.clNameErrorMsg, jsonCommon.errorString.minLength3Char);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    })

    it("On entering a single character with two trailing spaces into cost library name field should throw error message for minimum length under cost library name field", () => {
        pending(' to be implemented');
        common.deleteText(costLibraryCreationWizard.clNameInputText);
        costLibraryCreationWizard.clNameInputText.sendKeys(jsonCommon.textBoxInput.singleCharWithTwoTrailingSpaces);
        common.borderbottomred(costLibraryCreationWizard.clNameBorderBottom);
        common.retrieveErrorString(costLibraryCreationWizard.clNameErrorMsg, jsonCommon.errorString.minLength3Char);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    })

    it("On entering a blank space into cost library name field error message should be displayed stating 'This field is required'", () => {
        common.deleteText(costLibraryCreationWizard.clNameInputText);
        costLibraryCreationWizard.clNameInputText.sendKeys(protractor.Key.SPACE);
        common.borderbottomred(costLibraryCreationWizard.clNameBorderBottom);
        common.retrieveErrorString(costLibraryCreationWizard.clNameErrorMsg, jsonCommon.errorString.blankInput);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    })

    it("Verify that error message for max length is displayed under cost library name field upon entering more than 100 characters", () => {
        costLibraryCreationWizard.clNameInputText.sendKeys(jsonCommon.textBoxInput.input101Characters);
        common.borderbottomred(costLibraryCreationWizard.clNameBorderBottom);
        common.retrieveErrorString(costLibraryCreationWizard.clNameErrorMsg, jsonCommon.errorString.maxLength100char);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    })

    it("Verify that on clearing a 101th character, Error message displayed for max length under cost library name field should disappear", () => {
        costLibraryCreationWizard.clNameInputText.sendKeys(protractor.Key.BACK_SPACE);
        common.borderbottomblue(costLibraryCreationWizard.clNameBorderBottom);
    })

    it("Verify that cost library name field accepts all the characters(no control characters)", () => {
        common.deleteText(costLibraryCreationWizard.clNameInputText);
        costLibraryCreationWizard.clNameInputText.sendKeys(jsonCommon.textBoxInput.alphaNumericSpecialChar);
        common.borderbottomblue(costLibraryCreationWizard.clNameBorderBottom);
        common.deleteText(costLibraryCreationWizard.clNameInputText);
    })

    it("Verify that user should not be allowed to tab out of cost library name field without entering value into it", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderbottomred(costLibraryCreationWizard.clNameBorderBottom);
        common.retrieveErrorString(costLibraryCreationWizard.clNameErrorMsg, jsonCommon.errorString.blankInput);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    })

    it("Verify that once the user enters a valid cost library name the error message displayed for blank input should disappear", () => {
        costLibraryCreationWizard.clNameInputText.sendKeys(newCLName);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        costLibraryCreationWizard.retrieveDynamicInputEnteredIntoCLName();
    })

    it("Verify that the user is able to select Grid View by clicking on respective radio button", () => {
        common.clickOnElement(costLibraryCreationWizard.gridViewRadioButton);
        costLibraryCreationWizard.verifyGridViewIsSelected();
    })

    it("Verify that the user is able to select Form View by clicking on respective radio button", () => {
        common.clickOnElement(costLibraryCreationWizard.formViewRadioButton);
        costLibraryCreationWizard.verifyFormViewIsSelected();
    })

    it("Verify that user should be able to select Grid View by hitting ENTER when respective radio button has focus", () => {
        costLibraryCreationWizard.formViewRadioButton.sendKeys(protractor.Key.TAB);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        costLibraryCreationWizard.verifyGridViewIsSelected();
    })

    it("Verify that user should be able to select Form View by hitting ENTER when respective radio button has focus", () => {
        costLibraryCreationWizard.clNameInputText.sendKeys(protractor.Key.TAB);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        costLibraryCreationWizard.verifyFormViewIsSelected();
    })

    it("Verify that user should be able to select Grid View by hitting SPACE key when respective radio button has focus", () => {
        costLibraryCreationWizard.formViewRadioButton.sendKeys(protractor.Key.TAB);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
        costLibraryCreationWizard.verifyGridViewIsSelected();
    })

    it("Verify that user should be able to select Form View by hitting SPACE key when respective radio button has focus", () => {
        costLibraryCreationWizard.clNameInputText.sendKeys(protractor.Key.TAB);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
        costLibraryCreationWizard.verifyFormViewIsSelected();
    })

    it("Verify that the user is able to navigate to wizard 1 by clicking on the previous button", () => {
        costLibraryCreationWizard.clickOnPreviousButton();
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard2Header, jsonCostLibraryCreationWizard.titles.page1Title);
    })

    it("Verify that the user is able to navigate to wizard 2 from wizard 1 by hitting ENTER key on next button when it has tab focus", () => {
        costLibraryCreationWizard.costCenterTextInput.sendKeys(protractor.Key.TAB);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard2Header, jsonCostLibraryCreationWizard.titles.page2Title);
    })

    it("Verify that the user is able to navigate to wizard 1 from wizard 2 by hitting ENTER key on previous button when it has tab focus", () => {
        costLibraryCreationWizard.gridViewRadioButton.sendKeys(protractor.Key.TAB);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard2Header, jsonCostLibraryCreationWizard.titles.page1Title);
    })

    it("Verify that the user is able to navigate to wizard 2 from wizard 1 by hitting SPACE key on next button when it has tab focus", () => {
        costLibraryCreationWizard.costCenterTextInput.sendKeys(protractor.Key.TAB);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard2Header, jsonCostLibraryCreationWizard.titles.page2Title);
    })

    it("Verify that the user is able to navigate to wizard 1 from wizard 2 by hitting SPACE key on previous button when it has tab focus", () => {
        costLibraryCreationWizard.gridViewRadioButton.sendKeys(protractor.Key.TAB);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard2Header, jsonCostLibraryCreationWizard.titles.page1Title);
    })

    it("Verify that the user is able to navigate to wizard 2 by clicking on the next button", () => {
        costLibraryCreationWizard.clickOnNextButton();
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard2Header, jsonCostLibraryCreationWizard.titles.page2Title);
    })

    it("Verify that clicking on the create button should navigate to items and assemblies page", () => {
        costLibraryCreationWizard.clickOnCreateButton();
        browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.costLibrariesLink, jsonSystemLevelTable.systemLevelTableComponents.sectionheader1);
    })
})