import { NavigationHelper } from "../utils/navigationHelper.util";
import { Common } from "../utils/common.util";
import { Libraries } from "../pageObjects/librariesPage";
import { CostLibraryCreationWizard } from "../pageObjects/costLibraryCreationWizard";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { browser } from "protractor";
import { LoginPage } from "../pageObjects/loginPage";
import { protractor } from "protractor/built/ptor";
import { LeftNavigationPanel } from '../pageObjects/leftNavigationPanel';
import { MyGlobals } from "../../../../apps/twineui-e2e/globals";
import { ItemsAssemblies } from "../pageObjects/itemsAssembliesPage";
import { SystemLevelTables } from "../pageObjects/systemLevelTable";
import { WBSCreationWizard } from '../pageObjects/wbsCreationWizardPage';

const navigationHelper = new NavigationHelper();
const browserWaitHelper = new BrowserWaitHelper();
const common = new Common();
const params = browser.params;
const leftNavigationPanel = new LeftNavigationPanel();
const loginPage = new LoginPage();
const libraries = new Libraries();
const systemLevelTables = new SystemLevelTables();
const costLibraryCreationWizard = new CostLibraryCreationWizard();
const wbsCreationWizard = new WBSCreationWizard();
const itemsAssemblies = new ItemsAssemblies();

const jsonCostLibraryCreationWizard = require('../testData/costLibraryCreationWizardData.json')
const jsonCommon = require('../testData/commonData.json')
const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json');

describe("Verify Dashboard Page", () => {

    const wbsChip1 = costLibraryCreationWizard.wbschips.get(0);
    const wbsChipText1 = costLibraryCreationWizard.wbsChipText.get(0);
    const selectedChipBgColorRgb = jsonCostLibraryCreationWizard.colorCodeRgb.selectedChipBgColor;
    const selectedChipBgColorRgba = jsonCostLibraryCreationWizard.colorCodeRgba.selectedChipBgColor
    const deselectedChipBgColorRgb = jsonCostLibraryCreationWizard.colorCodeRgb.deselectedChipBgColor;
    const deselectedChipBgColorRgba = jsonCostLibraryCreationWizard.colorCodeRgba.deselectedChipBgColor;
    const selectedChipTextColorRgb = jsonCostLibraryCreationWizard.colorCodeRgb.chipTextSelectedState;
    const selectedChipTextColorRgba = jsonCostLibraryCreationWizard.colorCodeRgba.chipTextSelectedState;
    const deselectedChipTextColorRgb = jsonCostLibraryCreationWizard.colorCodeRgb.chipTextDeselectedState;
    const deselectedChipTextColorRgba = jsonCostLibraryCreationWizard.colorCodeRgba.chipTextDeselectedState;

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
    });

    it("User should be able to navigate to cost libraries landing page from dashboard page", () => {
        navigationHelper.navigateToCostLibrariesPage();
    });

    it('Verify that the user is able to delete all the existing cost libraries', () => {
        browser.sleep(3000);
        libraries.deleteExistingCostLibraries();
    });

    it('Verify that the user is able to delete all the existing WBS', () => {
        systemLevelTables.expandCollapseIcon.get(1).click();
        systemLevelTables.deleteExistingWbs();
    });

    it('Create multiple WBSes from system lavel tables', () => {
        wbsCreationWizard.createMultipleWBSTables();
    });

    it("User should be able to navigate to cost libraries landing page from dashboard page", () => {
        navigationHelper.navigateToCostLibrariesPage();
    });

    it('Enable Tables sharing for multiple WBSes',()=>{
        systemLevelTables.turnOnMultipleWBSTables();
    });

    it("Create a new cost library through the cost library creation wizards", () => {
        browser.sleep(3000);
        costLibraryCreationWizard.createNewCostLibraryWithDynamicCLName();
        navigationHelper.navigateToCostLibrariesPage();
    });

    // it("Verify that clicking on new library button displays the drop down options", () => {
    //     common.clickOnElement(libraries.newLibraryButton);
    //     expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
    // });

    it("Clicking on add cost library should take the user to cost library creation wizard", () => {
        libraries.addCostLibraryButton.click();
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    });

    // it("Verify that selecting start from scratch from new library drop down list should navigate to cost library creation wizard", () => {
    //     common.clickOnElement(libraries.startFromScratchOption);
    //     browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    // });

    // it("Verify that next button is in enabled state", () => {
    //     expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeTruthy();
    // });

    it("By default, Create button should be in enabled state", () => {
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeTruthy();
    })

    it("User should be able to close the cost library creation wizard by clicking on Esc button and libraries landing page should be displayed", () => {
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.escText, jsonCommon.buttonText.esc);
        common.clickOnElement(costLibraryCreationWizard.escIcon);
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
    });

    // it("Verify that clicking on new library button displays the drop down options", () => {
    //     common.clickOnElement(libraries.newLibraryButton);
    //     expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
    // });

    // it("Verify that selecting start from scratch from new library drop down list should navigate to cost library creation wizard", () => {
    //     common.clickOnElement(libraries.startFromScratchOption);
    //     browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    // });

    it("Clicking on add cost library should take the user to cost library creation wizard", () => {
        libraries.addCostLibraryButton.click();
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    });

    it("User should be able to close the cost library creation wizard by shifting focus to Esc button and hitting ENTER on it", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.ENTER);
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
        libraries.costLibrarynames.last().getText().then((costLibraryName) => {
            MyGlobals.duplicateCLName = costLibraryName;
            return MyGlobals.duplicateCLName;
        });
    });

    // it("Verify that clicking on new library button displays the drop down options", () => {
    //     common.clickOnElement(libraries.newLibraryButton);
    //     expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
    // });

    // it("Verify that selecting start from scratch from new library drop down list should navigate to cost library creation wizard", () => {
    //     common.clickOnElement(libraries.startFromScratchOption);
    //     browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    // });

    it("Clicking on add cost library should take the user to cost library creation wizard", () => {
        libraries.addCostLibraryButton.click();
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    });

    it("User should be able to close the cost library creation wizard by shifting focus to Esc button and hitting SPACE on it", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.SPACE);
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
        common.pageScrollBottom();
        systemLevelTables.expandCollapseIcon.get(1).click().then(() => {
            systemLevelTables.retrieveListOfOnlineWBSTables();
        });
    });

    // it("Verify that clicking on new library button displays the drop down options", () => {
    //     common.clickOnElement(libraries.newLibraryButton);
    //     expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
    // });

    // it("Verify that selecting start from scratch from new library drop down list should navigate to cost library creation wizard", () => {
    //     common.clickOnElement(libraries.startFromScratchOption);
    //     browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    // });

    it("Clicking on add cost library should take the user to cost library creation wizard", () => {
        libraries.addCostLibraryButton.click();
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    });

    it("Verify the field label of cost library name textbox", () => {
        expect(costLibraryCreationWizard.clNameFieldLabel.getText()).toBe(jsonCostLibraryCreationWizard.fieldLabels.clName);
    });

    it("Verify that once wizard 2 is loaded, Cost library name field should have a default cost library name", () => {
        expect(costLibraryCreationWizard.clNameInputText.getAttribute("ng-reflect-model")).toContain(jsonCostLibraryCreationWizard.textInput.defaultCLName);
    });

    it("Verify the content of the watermark text", () => {
        expect(costLibraryCreationWizard.clNameInputText.getAttribute("placeholder")).toBe(jsonCostLibraryCreationWizard.fieldLabels.clName)
    });

    it("Verify that the cost library name field should change to display its edit status when it has cursor focus", () => {
        common.borderBottomBlue(costLibraryCreationWizard.clNameBorderBottom);
    });

    it("On entering a single character into cost library name field, Error message for minimum length has to be displayed", () => {
        common.clearTextUsingBackspace(costLibraryCreationWizard.clNameInputText, 20);
        costLibraryCreationWizard.clNameInputText.sendKeys(jsonCommon.textBoxInput.singleChar, protractor.Key.TAB);
        common.borderBottomRed(costLibraryCreationWizard.clNameBorderBottom);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.clNameErrorMsg, jsonCommon.errorString.minLength3Char);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    it("Verify that error message thrown for minimum length is retained under cost library name field until user enters third character", () => {
        costLibraryCreationWizard.clNameInputText.sendKeys(jsonCommon.textBoxInput.singleChar, protractor.Key.TAB);
        common.borderBottomRed(costLibraryCreationWizard.clNameBorderBottom);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.clNameErrorMsg, jsonCommon.errorString.minLength3Char);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    // it("Next button in wizard 1 should be in enabled state when there is an error message in wizard 2", () => {
    //     costLibraryCreationWizard.previousButton.click();
    //     expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeTruthy();
    //     costLibraryCreationWizard.nextButton.click();
    // });

    it("As soon as the user enters third character into the cost library name field, Error message displayed for minimum length should disappear", () => {
        costLibraryCreationWizard.clNameInputText.sendKeys(jsonCommon.textBoxInput.singleChar);
        common.borderBottomBlue(costLibraryCreationWizard.clNameBorderBottom);
    });

    it("Verify that by clearing the cost library name, no error message should be displayed", () => {
        common.clearTextUsingBackspace(costLibraryCreationWizard.clNameInputText, 4);
        common.borderBottomBlue(costLibraryCreationWizard.clNameBorderBottom);
    });

    it("Make sure that leading and trailing spaces are trimmed in cost library name field", () => {
        // pending(' to be implemented');
        costLibraryCreationWizard.clNameInputText.sendKeys(jsonCommon.textBoxInput.singleCharWithLeadingAndTrailingSpace);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderBottomRed(costLibraryCreationWizard.clNameBorderBottom);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.clNameErrorMsg, jsonCommon.errorString.minLength3Char);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    it("Cost library name field should accept upto 100 characters", () => {
        common.clearTextUsingBackspace(costLibraryCreationWizard.clNameInputText, 4);
        browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.input100Characters);
        common.borderBottomBlue(costLibraryCreationWizard.clNameBorderBottom);
    });

    it("Cost library name field must be no more than 100 characters long", () => {
        browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.singleChar);
        common.borderBottomRed(costLibraryCreationWizard.clNameBorderBottom);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.clNameErrorMsg, jsonCommon.errorString.maxLength100char);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    it("Verify that on clearing a 101th character, Error message displayed for max length under cost library name field should disappear", () => {
        common.clearTextUsingBackspace(costLibraryCreationWizard.clNameInputText, 1);
        common.borderBottomBlue(costLibraryCreationWizard.clNameBorderBottom);
    });

    it("Cost library name field - Keystroke should be stopped upon reaching the max length plus one", () => {
        common.ensureKeystrokeStopsOnReachingMaxLengthPlus1(costLibraryCreationWizard.clNameInputText, costLibraryCreationWizard.clNameBorderBottom, costLibraryCreationWizard.clNameErrorMsg, jsonCommon.errorString.maxLength100char, "ng-reflect-model", 101);
    });

    it("Verify that cost library name field accepts all the characters(no control characters)", () => {
        common.clearTextUsingBackspace(costLibraryCreationWizard.clNameInputText, 101);
        browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.alphaNumericSpecialChar);
        common.borderBottomBlue(costLibraryCreationWizard.clNameBorderBottom);
    });

    it("Mandatory field error message should be displayed when user tabs out of cost library name field without entering value into it", () => {
        common.clearTextUsingBackspace(costLibraryCreationWizard.clNameInputText, 69);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderBottomRed(costLibraryCreationWizard.clNameBorderBottom);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.clNameErrorMsg, jsonCommon.errorString.blankInput);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    it("User should be allowed to access other components in the page when there is an error message in cost library name field", () => {
        browser.driver.switchTo().activeElement().click();
        costLibraryCreationWizard.verifyUXOfAChipInSelectedDeselectedState(wbsChip1, selectedChipBgColorRgb, selectedChipBgColorRgba, wbsChipText1, selectedChipTextColorRgb, selectedChipTextColorRgba);
    })

    it("Cost library name field should accept two substrings seperated by a space", () => {
        browser.driver.switchTo().activeElement().click();
        costLibraryCreationWizard.clNameInputText.sendKeys(jsonCommon.textBoxInput.stringsWithSpacesInBetween);
        common.borderBottomBlue(costLibraryCreationWizard.clNameBorderBottom);
        common.clearTextUsingBackspace(costLibraryCreationWizard.clNameInputText, 26);
    });

    it("Make sure that the cost library name field does not allow duplicates", () => {
        browser.driver.switchTo().activeElement().sendKeys(MyGlobals.duplicateCLName, protractor.Key.TAB);
        common.borderBottomRed(costLibraryCreationWizard.clNameBorderBottom);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.clNameErrorMsg, jsonCostLibraryCreationWizard.errorString.duplicationErrorCLName);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    it("Verify that the user is able to enter a valid cost library name", () => {
        costLibraryCreationWizard.enterDynamicValueIntoCostLibraryNameTextBox();
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    });

    it("Verify the field label of WBS bounding box", () => {
        expect(costLibraryCreationWizard.wbsFieldLabel.getText()).toBe(jsonCostLibraryCreationWizard.fieldLabels.WBS);
    });

    it("Verify that WBS bounding box is populated with all the available WBS tables", () => {
        costLibraryCreationWizard.compareWBSChipListWithAvailableWBSTables();
    });

    it("By default, all the WBS chips should be in de-selected state", () => {
        costLibraryCreationWizard.verifyTheStateOfChips(costLibraryCreationWizard.wbschips, deselectedChipBgColorRgb, deselectedChipBgColorRgba, costLibraryCreationWizard.wbsChipText, deselectedChipTextColorRgb, deselectedChipTextColorRgba);
    });

    it("Verify that the user should be able to select a chip by clicking on a chip and the respective chip should change to display its selected state", () => {
        common.clickOnElement(wbsChip1);
        costLibraryCreationWizard.verifyUXOfAChipInSelectedDeselectedState(wbsChip1, selectedChipBgColorRgb, selectedChipBgColorRgba, wbsChipText1, selectedChipTextColorRgb, selectedChipTextColorRgba);
    });

    it("Verify that the user should be able to de-select a chip by clicking on a chip and the respective chip should change to display its default state", () => {
        common.clickOnElement(wbsChip1);
        costLibraryCreationWizard.verifyUXOfAChipInSelectedDeselectedState(wbsChip1, deselectedChipBgColorRgb, deselectedChipBgColorRgba, wbsChipText1, deselectedChipTextColorRgb, deselectedChipTextColorRgba);
    });

    it("Verify that the user should be able to select a chip by pressing enter key when a chip has focus and the respective chip should change to display its selected state", () => {
        wbsChip1.sendKeys(protractor.Key.ENTER);
        costLibraryCreationWizard.verifyUXOfAChipInSelectedDeselectedState(wbsChip1, selectedChipBgColorRgb, selectedChipBgColorRgba, wbsChipText1, selectedChipTextColorRgb, selectedChipTextColorRgba);
    });

    it("Verify that the user should be able to de-select a chip by pressing enter key when a chip has focus and the respective chip should change to display its default state", () => {
        wbsChip1.sendKeys(protractor.Key.ENTER);
        costLibraryCreationWizard.verifyUXOfAChipInSelectedDeselectedState(wbsChip1, deselectedChipBgColorRgb, deselectedChipBgColorRgba, wbsChipText1, deselectedChipTextColorRgb, deselectedChipTextColorRgba);
    });

    it("Verify that the user should be able to select a chip by pressing space-bar key when a chip has focus and the respective chip should change to display its selected state", () => {
        wbsChip1.sendKeys(protractor.Key.SPACE);
        costLibraryCreationWizard.verifyUXOfAChipInSelectedDeselectedState(wbsChip1, selectedChipBgColorRgb, selectedChipBgColorRgba, wbsChipText1, selectedChipTextColorRgb, selectedChipTextColorRgba);
    });

    it("Verify that the user should be able to de-select a chip by pressing space-bar key when a chip has focus and the respective chip should change to display its default state", () => {
        wbsChip1.sendKeys(protractor.Key.SPACE);
        costLibraryCreationWizard.verifyUXOfAChipInSelectedDeselectedState(wbsChip1, deselectedChipBgColorRgb, deselectedChipBgColorRgba, wbsChipText1, deselectedChipTextColorRgb, deselectedChipTextColorRgba);
    });

    it("Verify that the user should be able to select all the available WBS chips by clicking on each one of those", () => {
        costLibraryCreationWizard.eachAndEveryChipShouldBeClickable(costLibraryCreationWizard.wbschips, selectedChipBgColorRgb, selectedChipBgColorRgba, costLibraryCreationWizard.wbsChipText, selectedChipTextColorRgb, selectedChipTextColorRgba);
    });

    it("Verify that the user should be able to de-select all the selected WBS chips by clicking on each one of the selected chips", () => {
        costLibraryCreationWizard.eachAndEveryChipShouldBeClickable(costLibraryCreationWizard.wbschips, deselectedChipBgColorRgb, deselectedChipBgColorRgba, costLibraryCreationWizard.wbsChipText, deselectedChipTextColorRgb, deselectedChipTextColorRgba);
    });

    it("Verify that the user should be able to select all the available WBS chips using ENTER key", () => {
        costLibraryCreationWizard.selectEachAndEveryChipUsingKeyboardAction(costLibraryCreationWizard.wbschips, protractor.Key.ENTER, selectedChipBgColorRgb, selectedChipBgColorRgba, costLibraryCreationWizard.wbsChipText, selectedChipTextColorRgb, selectedChipTextColorRgba);
    });

    it("Verify that the user should be able to de-select all the selected WBS chips using ENTER key", () => {
        costLibraryCreationWizard.selectEachAndEveryChipUsingKeyboardAction(costLibraryCreationWizard.wbschips, protractor.Key.ENTER, deselectedChipBgColorRgb, deselectedChipBgColorRgba, costLibraryCreationWizard.wbsChipText, deselectedChipTextColorRgb, deselectedChipTextColorRgba);
    });

    it("Verify that the user should be able to select all the available WBS chips using SPACEBAR key", () => {
        costLibraryCreationWizard.selectEachAndEveryChipUsingKeyboardAction(costLibraryCreationWizard.wbschips, protractor.Key.ENTER, selectedChipBgColorRgb, selectedChipBgColorRgba, costLibraryCreationWizard.wbsChipText, selectedChipTextColorRgb, selectedChipTextColorRgba);
    });

    it("Verify that the user should be able to de-select all the selected WBS chips using SPACEBAR key", () => {
        costLibraryCreationWizard.selectEachAndEveryChipUsingKeyboardAction(costLibraryCreationWizard.wbschips, protractor.Key.ENTER, deselectedChipBgColorRgb, deselectedChipBgColorRgba, costLibraryCreationWizard.wbsChipText, deselectedChipTextColorRgb, deselectedChipTextColorRgba);
    });

    it("Verify the content of multi-dimensional pricing title and hint text", () => {
        expect(costLibraryCreationWizard.multiPricingTitle.getText()).toBe(jsonCostLibraryCreationWizard.titles.multiPricing);
        expect(costLibraryCreationWizard.multiPricingHintText.getText()).toBe(jsonCostLibraryCreationWizard.hintText.multiPricing);
    });

    it("By default, enable multi-dimensional pricing toggle should be in disabled state", () => {
        expect(costLibraryCreationWizard.toggleButton.getAttribute("class")).toBe(jsonCostLibraryCreationWizard.toggleAttributeValue.disabled);
    });

    it("Verify that the user is able to enable multi-pricing toggle by clicking on it", () => {
        common.clickOnElement(costLibraryCreationWizard.toggleButton);
        expect(costLibraryCreationWizard.toggleButton.getAttribute("class")).toBe(jsonCostLibraryCreationWizard.toggleAttributeValue.enabled);
        expect(costLibraryCreationWizard.costCenterTextInput.isDisplayed()).toBeTruthy();
        common.borderBottomBlue(costLibraryCreationWizard.borderBottomCC);
    });

    // it("Verify that the next button is disabled once the enable multi-pricing toggle is enabled", () => {
    //     expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeFalsy();
    // })

    it("Verify that the create button is disabled once the enable multi-pricing toggle is enabled", () => {
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    it("Verify that the user is able to disable multi-pricing toggle by clicking on it", () => {
        common.clickOnElement(costLibraryCreationWizard.toggleButton);
        expect(costLibraryCreationWizard.toggleButton.getAttribute("class")).toBe(jsonCostLibraryCreationWizard.toggleAttributeValue.disabled);
    });

    // it("Verify that the next button is enabled once the enable multi-pricing toggle is disabled", () => {
    //     expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeTruthy();
    // })

    it("Verify that the create button is enabled once the enable multi-pricing toggle is disabled", () => {
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeTruthy();
    });

    it("Verify that the user is able to enable multi-pricing toggle by pressing ENTER key when the toggle is focused", () => {
        costLibraryCreationWizard.wbschips.last().sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
        expect(costLibraryCreationWizard.toggleButton.getAttribute("class")).toBe(jsonCostLibraryCreationWizard.toggleAttributeValue.enabled);
        expect(costLibraryCreationWizard.costCenterTextInput.isDisplayed()).toBeTruthy();
        common.borderBottomBlue(costLibraryCreationWizard.borderBottomCC);
    });

    it("Verify that the user is able to disable multi-pricing toggle by pressing ENTER key when the toggle is focused", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.ENTER);
        expect(costLibraryCreationWizard.toggleButton.getAttribute("class")).toBe(jsonCostLibraryCreationWizard.toggleAttributeValue.disabled);
    });

    it("Verify that the user is able to enable multi-pricing toggle by pressing SPACE key when the toggle is focused", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
        expect(costLibraryCreationWizard.toggleButton.getAttribute("class")).toBe(jsonCostLibraryCreationWizard.toggleAttributeValue.enabled);
        expect(costLibraryCreationWizard.costCenterTextInput.isDisplayed()).toBeTruthy();
        common.borderBottomBlue(costLibraryCreationWizard.borderBottomCC);
    });

    it("Verify that the user is able to disable multi-pricing toggle by pressing SPACE key when the toggle is focused", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.SPACE);
        expect(costLibraryCreationWizard.toggleButton.getAttribute("class")).toBe(jsonCostLibraryCreationWizard.toggleAttributeValue.disabled);
    });

    it("Verify that the error message for mandatory field is displayed under cost center bounding box as soon as the user tabs out of the cost center bounding box without entering value into it", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderBottomRed(costLibraryCreationWizard.borderBottomCC);
        common.retrieveErrorString(costLibraryCreationWizard.costCenterErrorMsg, jsonCommon.errorString.blankInput);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    it("User should be allowed to access other components in the page when there is an error message in cost center field", () => {
        common.clickOnElement(costLibraryCreationWizard.wbschips.last());
        costLibraryCreationWizard.verifyUXOfAChipInSelectedDeselectedState(wbsChip1, selectedChipBgColorRgb, selectedChipBgColorRgba, wbsChipText1, selectedChipTextColorRgb, selectedChipTextColorRgba);
    });

    it("As soon as the user starts entering text watermark text should be replaced by appropriate field label", () => {
        costLibraryCreationWizard.costCenterTextInput.sendKeys(jsonCommon.textBoxInput.singleChar);
        expect(costLibraryCreationWizard.costCenterFieldLabel.isDisplayed()).toBeTruthy();
    });

    it("Verify the cost center bounding box field label", () => {
        // costLibraryCreationWizard.costCenterFieldLabel.getText().then((text) => {
        //     expect(text).toBe(jsonCostLibraryCreationWizard.fieldLabels.costCenter);
        // });
        expect(costLibraryCreationWizard.costCenterFieldLabel.getText()).toBe(jsonCostLibraryCreationWizard.fieldLabels.costCenter);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    });

    it("As soon as the user enters a blank space into the empty cost center bounding box which doesn't has at least one valid chip, error message for blank cost center should be displayed", () => {
        browser.driver.switchTo().activeElement().sendKeys(" ");
        common.borderBottomRed(costLibraryCreationWizard.borderBottomCC);
        common.retrieveErrorString(costLibraryCreationWizard.costCenterErrorMsg, jsonCostLibraryCreationWizard.errorString.blankCostCenter)
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
    });

    it("Error string displayed for blank cost center should disappear as soon as the user enters a character followed by blank space and Add new Cost Center/Location hint text should be displayed", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE, jsonCommon.textBoxInput.singleChar);
        common.borderBottomBlue(costLibraryCreationWizard.borderBottomCC);
        expect(costLibraryCreationWizard.addNewCCtext.isDisplayed()).toBeTruthy();
        expect(costLibraryCreationWizard.addNewCCtext.getText()).toBe(jsonCostLibraryCreationWizard.hintText.addNewCostCenter);
    });

    it("Verify that the user is able to add new cost center by clicking on the add new cost center hint text", () => {
        common.clearTextUsingBackspace(costLibraryCreationWizard.costCenterTextInput, 3);
        costLibraryCreationWizard.addNewCostCenterChip(jsonCostLibraryCreationWizard.textInput.ccValidInput1);
    })

    // it("Verify that the next button is enabled when the user adds atleast one valid cost center chip", () => {
    //     expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeTruthy();
    // })

    it("Verify that the create button is enabled upon adding a valid cost center chip", () => {
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeTruthy();
    });

    it("Verify that the user is able to add new cost center by hitting enter after he/she completes typing text", () => {
        costLibraryCreationWizard.costCenterTextInput.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput2, protractor.Key.ENTER);
        costLibraryCreationWizard.verifyPresenceOfNewlyAddedCostCenterChip(jsonCostLibraryCreationWizard.textInput.ccValidInput2);
    });

    it("Make sure that the cursor focus is retained with the cost center bounding box until and unless user tabs out of it", () => {
        common.borderBottomBlue(costLibraryCreationWizard.borderBottomCC);
    });

    it("Verify that the user is able to add multiple cost center chips one-at-a-time", () => {
        costLibraryCreationWizard.addMultipleCostCenterChips();
    });

    it("Cost center bounding box should not retain its edit status even after shifting focus away from it", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB).then(() => {
            common.borderBottomWhite(costLibraryCreationWizard.borderBottomCC);
        });
    });

    it("Verify that the cost center field does not allow duplicate values", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SHIFT, protractor.Key.TAB)
        costLibraryCreationWizard.ensureCCFieldDoesNotAllowDuplicateValues(costLibraryCreationWizard.costCenterTextInput, jsonCostLibraryCreationWizard.textInput.ccValidInput4);
    });

    // it("Make sure that the next button is disabled when the cost center field throws duplication error message", () => {
    //     expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeFalsy();
    // })

    it("Make sure that the create button is disabled when the cost center field throws duplication error message", () => {
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    it("Make sure that the duplication error message disappears after clearing the duplicate cost center", () => {
        common.clearTextUsingBackspace(costLibraryCreationWizard.costCenterTextInput, 8);
        common.borderBottomBlue(costLibraryCreationWizard.borderBottomCC);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeTruthy();
    });

    it("Make sure that the cost center field is case insensitive", () => {
        costLibraryCreationWizard.ensureCCFieldDoesNotAllowDuplicateValues(costLibraryCreationWizard.costCenterTextInput, jsonCostLibraryCreationWizard.textInput.caseSensitiveInput);
    });

    // it("Make sure that the next button is disabled when the cost center field throws duplication error message", () => {
    //     expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeFalsy();
    // });

    it("Make sure that the create button is disabled when the cost center field throws duplication error message", () => {
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    it("Verify that the user is able to remove a cost center by clicking on delete icon", () => {
        costLibraryCreationWizard.retrieveCostCenterCountBeforeAdditionDeletion();
        costLibraryCreationWizard.removeACostCenter(jsonCostLibraryCreationWizard.textInput.ccValidInput4);
        costLibraryCreationWizard.retrieveCostCenterCountAfterAdditionDeletion();
    });

    it("Make sure that the chip count is decremented by 1 after deletion", () => {
        expect(MyGlobals.ccCountAfterAdditionDeletion).toEqual(MyGlobals.ccCountBeforeAdditionDeletion - 1);
    });

    it("Make sure that the duplication error message disappears once the user clears the original cost center chip", () => {
        common.borderBottomBlue(costLibraryCreationWizard.borderBottomCC);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeTruthy();
        expect(costLibraryCreationWizard.addNewCCtext.isDisplayed()).toBeTruthy();
    });

    it("User should be allowed to add new cost center by pressing the enter key when add new cost center hint text has the tab focus", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
        costLibraryCreationWizard.verifyPresenceOfNewlyAddedCostCenterChip(jsonCostLibraryCreationWizard.textInput.caseSensitiveInput);
    });

    it("Make sure that the cost center field accepts alphanumeric characters", () => {
        costLibraryCreationWizard.addNewCostCenterChip(jsonCommon.textBoxInput.inputAlphanumeric);
    });

    it("Verify that the user is able to remove a cost centerby hitting ENTER key when respective delete icon has focus", () => {
        costLibraryCreationWizard.retrieveCostCenterCountBeforeAdditionDeletion();
        costLibraryCreationWizard.removeCostCenterUsingKeyboardAction(protractor.Key.ENTER);
        costLibraryCreationWizard.retrieveCostCenterCountAfterAdditionDeletion();
    });

    it("Make sure that the chip count is decremented by 1 after deletion", () => {
        expect(MyGlobals.ccCountAfterAdditionDeletion).toEqual(MyGlobals.ccCountBeforeAdditionDeletion - 1);
    });

    it("Verify that the user is able to remove a cost center by hitting SPACE key when respective delete icon has focus", () => {
        costLibraryCreationWizard.retrieveCostCenterCountBeforeAdditionDeletion();
        costLibraryCreationWizard.removeCostCenterUsingKeyboardAction(protractor.Key.SPACE);
        costLibraryCreationWizard.removeCostCenterUsingKeyboardAction(protractor.Key.SPACE);
    });

    it("Make sure that the chip count is decremented by 1 after deletion", () => {
        costLibraryCreationWizard.retrieveCostCenterCountAfterAdditionDeletion().then(() => {
            expect(MyGlobals.ccCountAfterAdditionDeletion).toEqual(MyGlobals.ccCountBeforeAdditionDeletion - 2);
        });
    });

    it("Cost center field should not throw any error message for maxlength upto 30 characters", () => {
        costLibraryCreationWizard.createButton.sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), jsonCommon.textBoxInput.input30Characters);
        common.borderBottomBlue(costLibraryCreationWizard.borderBottomCC);
        expect(costLibraryCreationWizard.addNewCCtext.isDisplayed()).toBeTruthy();
    });

    it("As soon as the user enters 31st character maxlength error message has to be displayed", () => {
        browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.singleChar);
        common.borderBottomRed(costLibraryCreationWizard.borderBottomCC);
        common.retrieveErrorString(costLibraryCreationWizard.costCenterErrorMsg, jsonCostLibraryCreationWizard.errorString.maxLength);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    it("User should not be able to add a cost center chip with lengthy name which has more than 30 characters", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        costLibraryCreationWizard.ensureCCFieldAllowsOnly30Characters(jsonCommon.textBoxInput.input31Characters);
    });

    it("Make sure that single clicking on a cost center chip doesn't change to display its filtered state", () => {
        common.clearTextUsingBackspace(costLibraryCreationWizard.costCenterTextInput, 32);
        costLibraryCreationWizard.costCenterChips.first().click();
        common.retrieveColor(costLibraryCreationWizard.costCenterChips.first(), "background-color", jsonCostLibraryCreationWizard.colorCodeRgb.deselectedChipBgColor, jsonCostLibraryCreationWizard.colorCodeRgba.deselectedChipBgColor);
    });

    it("Double clicking on a cost center chip should change to display its edit state", () => {
        browser.actions().doubleClick(costLibraryCreationWizard.costCenterChips.first()).perform();
        expect(costLibraryCreationWizard.costCenterInEditState.isDisplayed()).toBeTruthy();
        browser.sleep(2000);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    });

    it("Hitting enter key after editing a cost center should convert the edited cost center as a chip", () => {
        browser.driver.switchTo().activeElement().sendKeys(jsonCostLibraryCreationWizard.textInput.editedCC);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        costLibraryCreationWizard.ensureChangesAreSavedToCostCenterChip(jsonCostLibraryCreationWizard.textInput.editedCC);
    });

    it("Upon editing the cost center chips, duplicate cost center names should not be allowed", () => {
        costLibraryCreationWizard.retrieveCostCenterCountBeforeAdditionDeletion().then(() => {
            browser.sleep(2000);
            costLibraryCreationWizard.ensureDuplicateCCIsNotAllowedUponEditing(jsonCostLibraryCreationWizard.textInput.editedCC);
        });
    });

    it("Make sure that the user is able to remove a cost center chip by clearing the cost center's text", () => {
        costLibraryCreationWizard.costCenterInEditState.click();
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB).then(() => {
            costLibraryCreationWizard.retrieveCostCenterCountAfterAdditionDeletion();
        });
    });

    it("Make sure that the chip count is decremented by 1 after deletion", () => {
        expect(MyGlobals.ccCountAfterAdditionDeletion).toEqual(MyGlobals.ccCountBeforeAdditionDeletion - 1);
    });

    // it("Make sure that the next button is enabled", () => {
    //     expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeTruthy();
    // })

    it("Make sure that the create button is enabled", () => {
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeTruthy();
    });

    it("User should be able to delete a edited cost center chip", () => {
        costLibraryCreationWizard.retrieveCostCenterCountBeforeAdditionDeletion();
        costLibraryCreationWizard.removeCostCenterUsingKeyboardAction(protractor.Key.ENTER);
        costLibraryCreationWizard.retrieveCostCenterCountAfterAdditionDeletion();
    });

    it("Make sure that the chip count is decremented by 1 after deletion", () => {
        expect(MyGlobals.ccCountAfterAdditionDeletion).toEqual(MyGlobals.ccCountBeforeAdditionDeletion - 1);
    });

    it("Make sure that the next button is disabled after removing the last available cost center chip", () => {
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeFalsy();
        browser.sleep(5000);
    });

    it("Make sure that the leading and trailing spaces are trimmed for the first cost center chip", () => {
        costLibraryCreationWizard.ensureLeadingAndTrailingSpacesAreTrimmedForEachAndEveryCCChip(jsonCommon.textBoxInput.singleCharWithLeadingAndTrailingSpace, jsonCommon.textBoxInput.singleChar);
    });

    it("Make sure that the leading and trailing spaces are trimmed even for the second consecutive cost center chip", () => {
        costLibraryCreationWizard.ensureLeadingAndTrailingSpacesAreTrimmedForEachAndEveryCCChip(jsonCostLibraryCreationWizard.textInput.singleCharWithLeadingAndTrailingSpace, jsonCostLibraryCreationWizard.textInput.singleCharCC);
    });

    it("Make sure that the cost center field accepts alphanumeric characters upon editing", () => {
        costLibraryCreationWizard.ensureCCAcceptsBothAlphanumericSpecialCharsUponEditing(jsonCommon.textBoxInput.inputAlphanumeric);
    });

    it("Make sure that the cost center field accepts all the special characters upon editing", () => {
        costLibraryCreationWizard.ensureCCAcceptsBothAlphanumericSpecialCharsUponEditing(jsonCommon.textBoxInput.specialCharacters);
    });

    it("Make sure leading and trailing spaces are trimmed upon editing a cost center chip", () => {
        costLibraryCreationWizard.ensureLeadingAndTrailingSpacesAreTrimmedUponEditingCCChip(jsonCostLibraryCreationWizard.textInput.editedCCWithLeadingTrailingSpaces, jsonCostLibraryCreationWizard.textInput.singleCharCC1);
    });

    it("Upon editing a cost center field it should accept only 30 characters", () => {
        costLibraryCreationWizard.ensureCCAcceptsOnly30CharacUponEditing();
    });

    it("User should not be able to add a cost center with lengthy name which has more than 30 characters while editing an existing cost center chip", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        costLibraryCreationWizard.ensureCCFieldAllowsOnly30Characters(jsonCommon.textBoxInput.input31Characters);
        costLibraryCreationWizard.costCenterInEditState.click();
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    });

    // // it("Verify that the user is able to navigate to wizard 2 by clicking on next button", () => {
    // //     expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeTruthy();
    // //     costLibraryCreationWizard.clickOnNextButton();
    // //     browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard2Header, jsonCostLibraryCreationWizard.titles.page2Title);
    // // })

    // // it("Verify that the user is able to navigate to wizard 1 by clicking on the previous button", () => {
    // //     costLibraryCreationWizard.clickOnPreviousButton();
    // //     browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    // // })

    it("Make sure that the changes are saved upon editing cost center chip", () => {
        costLibraryCreationWizard.ensureChangesAreSavedToCostCenterChip(jsonCostLibraryCreationWizard.textInput.singleCharCC1);
    });

    it("Make sure that the cost center field accepts all the special characters", () => {
        costLibraryCreationWizard.costCenterTextInput.sendKeys(jsonCommon.textBoxInput.specialCharacters);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        expect(costLibraryCreationWizard.costCenterChipTexts.last().getText()).toBe(jsonCommon.textBoxInput.specialCharacters);
    });

    it("Upon editing cost center should be case insensitive", () => {
        costLibraryCreationWizard.ensureDuplicateCCIsNotAllowedUponEditing(jsonCostLibraryCreationWizard.textInput.caseSensitiveInputEdit);
    });

    it("Make sure that the create button is enabled upon clearing the duplicate error", () => {
        costLibraryCreationWizard.costCenterInEditState.click();
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        expect(costLibraryCreationWizard.createButton.isEnabled()).toBeTruthy();
    });

    // it("Verify that the user is able to navigate to wizard 2 by clicking on next button", () => {
    //     browser.driver.switchTo().activeElement().sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    //     browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    //     expect(costLibraryCreationWizard.nextButton.isEnabled()).toBeTruthy();
    //     costLibraryCreationWizard.clickOnNextButton();
    //     browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard2Header, jsonCostLibraryCreationWizard.titles.page2Title);
    // })

    // // it("Verify that work in form view and work in grid view should be displayed with radio button for each of those", () => {
    // //     expect(costLibraryCreationWizard.formViewRadioButton.isDisplayed()).toBeTruthy();
    // //     expect(costLibraryCreationWizard.gridViewRadioButton.isDisplayed()).toBeTruthy();
    // // })

    // // it("By default, Work in form view should be selected", () => {
    // //     expect(costLibraryCreationWizard.formViewRadioButton.getAttribute("svgicon")).toBe(jsonCostLibraryCreationWizard.radioButtonAttributeValue.selected);
    // // })

    // // it("Verify that the user is able to select Grid View by clicking on respective radio button", () => {
    // //     common.clickOnElement(costLibraryCreationWizard.gridViewRadioButton);
    // //     costLibraryCreationWizard.verifyGridViewIsSelected();
    // // })

    // // it("Verify that the user is able to select Form View by clicking on respective radio button", () => {
    // //     common.clickOnElement(costLibraryCreationWizard.formViewRadioButton);
    // //     costLibraryCreationWizard.verifyFormViewIsSelected();
    // // })

    // // it("Verify that user should be able to select Grid View by hitting ENTER when respective radio button has focus", () => {
    // //     costLibraryCreationWizard.formViewRadioButton.sendKeys(protractor.Key.TAB);
    // //     browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    // //     costLibraryCreationWizard.verifyGridViewIsSelected();
    // // })

    // // it("Verify that user should be able to select Form View by hitting ENTER when respective radio button has focus", () => {
    // //     costLibraryCreationWizard.clNameInputText.sendKeys(protractor.Key.TAB);
    // //     browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    // //     costLibraryCreationWizard.verifyFormViewIsSelected();
    // // })

    // // it("Verify that user should be able to select Grid View by hitting SPACE key when respective radio button has focus", () => {
    // //     costLibraryCreationWizard.formViewRadioButton.sendKeys(protractor.Key.TAB);
    // //     browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
    // //     costLibraryCreationWizard.verifyGridViewIsSelected();
    // // })

    // // it("Verify that user should be able to select Form View by hitting SPACE key when respective radio button has focus", () => {
    // //     costLibraryCreationWizard.clNameInputText.sendKeys(protractor.Key.TAB);
    // //     browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
    // //     costLibraryCreationWizard.verifyFormViewIsSelected();
    // // })

    // // it("Verify that the user is able to navigate to wizard 1 by clicking on the previous button", () => {
    // //     costLibraryCreationWizard.clickOnPreviousButton();
    // //     browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    // // })

    // // it("Verify that the user is able to navigate to wizard 2 from wizard 1 by hitting ENTER key on next button when it has tab focus", () => {
    // //     costLibraryCreationWizard.ccTextInputCreationWizard.sendKeys(protractor.Key.TAB);
    // //     browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    // //     browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard2Header, jsonCostLibraryCreationWizard.titles.page2Title);
    // // })

    // // it("Verify that the user is able to navigate to wizard 1 from wizard 2 by hitting ENTER key on previous button when it has tab focus", () => {
    // //     costLibraryCreationWizard.gridViewRadioButton.sendKeys(protractor.Key.TAB);
    // //     browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    // //     browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    // // })

    // // it("Verify that the user is able to navigate to wizard 2 from wizard 1 by hitting SPACE key on next button when it has tab focus", () => {
    // //     costLibraryCreationWizard.ccTextInputCreationWizard.sendKeys(protractor.Key.TAB);
    // //     browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
    // //     browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard2Header, jsonCostLibraryCreationWizard.titles.page2Title);
    // // })

    // // it("Verify that the user is able to navigate to wizard 1 from wizard 2 by hitting SPACE key on previous button when it has tab focus", () => {
    // //     costLibraryCreationWizard.gridViewRadioButton.sendKeys(protractor.Key.TAB);
    // //     browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
    // //     browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
    // // })

    // // it("Verify that the user is able to navigate to wizard 2 by clicking on the next button", () => {
    // //     costLibraryCreationWizard.clickOnNextButton();
    // //     browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard2Header, jsonCostLibraryCreationWizard.titles.page2Title);
    // // })

    it("Verify that clicking on the create button should navigate to items and assemblies page", () => {
        costLibraryCreationWizard.clickOnCreateButton();
        browserWaitHelper.waitForElement(itemsAssemblies.costLibrariesBreadcrumb);
        // browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.costLibrariesLink, jsonCostLibrarySectionData.headers.pageHeader);
    })
})