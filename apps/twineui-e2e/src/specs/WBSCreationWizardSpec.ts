import { browser, protractor } from 'protractor'
import { SystemLevelTables } from '../pageObjects/systemLevelTable';
import { WBSCreationWizard } from '../pageObjects/wBSCreationWizardPage';
import { LoginPage } from '../pageObjects/loginPage';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { Common } from '../utils/common.util';
import { Libraries } from "../pageObjects/librariesPage";
import { NavigationHelper } from '../utils/navigationHelper.util';
import { MyGlobals } from '../../../../apps/twineui-e2e/globals';

const loginPage = new LoginPage();
const jsonCommon = require('../testData/commonData.json')
const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json')
const jsonWBSCreationWizard = require('../testData/wBSCreationWizardData.json');

const navigationHelper = new NavigationHelper();
const libraries = new Libraries();
const systemLevelTables = new SystemLevelTables();
const params = browser.params;
const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();
const wbsCreationWizard = new WBSCreationWizard();

describe('WBS creation', () => {

    /*************************** WBS Creation Wizard 1 ************************/

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
    });

    it('Select libraries from left navigation panel to navigate to Cost libraries & System level tables page', () => {
        navigationHelper.navigateToCostLibrariesPage();
    });

    it("User should be able to create a WBS Table", () => {
        wbsCreationWizard.createNewWBS(1);
        navigationHelper.navigateToCostLibrariesPage();
    });

    it("Verify that clicking on NEW TABLE button displays the drop down options", () => {
        common.pageScrollBottom();
        common.clickOnElement(systemLevelTables.newTableButton);
        expect(systemLevelTables.newTableDropDownList.isDisplayed()).toBeTruthy();
    });

    // it("Verify that selecting WBS from new table drop down list navigates to WBS creation wizard screen 1", () => {
    //     common.clickOnElement(systemLevelTables.newTableDropDownListItems.first());
    //     browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
    // });

    it("Verify that selecting WBS from new table drop down list navigates to WBS creation wizard", () => {
        common.clickOnElement(systemLevelTables.newTableDropDownListItems);
        browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard2Header, jsonWBSCreationWizard.titles.page2Title);
    });

    // it('Verify that the UX of step indicator in WBS creation wizard screen 1', () => {
    //     expect(wbsCreationWizard.stepIndicatorWizard1.isDisplayed()).toBeTruthy();
    //     common.retrieveColor(wbsCreationWizard.stepIndicatorCircleIcon.first(), "fill", jsonWBSCreationWizard.colourCodeRgb.stepIndicatorSelectedState, jsonWBSCreationWizard.colourCodeRgba.stepIndicatorSelectedState);
    //     common.retrieveColor(wbsCreationWizard.stepIndicatorCircleIcon.last(), "fill", jsonWBSCreationWizard.colourCodeRgb.stepIndicatorDeselectedState, jsonWBSCreationWizard.colourCodeRgba.stepIndicatorDeselectedState);
    // });

    // it("By default, next button should be in enabled state", () => {
    //     expect(wbsCreationWizard.nextButton.isEnabled()).toBeTruthy();
    //     common.retrieveColor(wbsCreationWizard.nextButton, "background-color", jsonWBSCreationWizard.colourCodeRgb.ButtonEnabledState, jsonWBSCreationWizard.colourCodeRgba.ButtonEnabledState)
    // });

    // it("User should be able to close the WBS creation wizard by clicking on Esc button and libraries landing page should be displayed", () => {
    //     browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.escText, jsonCommon.buttonText.esc);
    //     common.clickOnElement(wbsCreationWizard.escIcon);
    //     browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
    // });

    // it("Verify that clicking on NEW TABLE button displays the drop down options", () => {
    //     common.mouseMove(systemLevelTables.newTableButton);
    //     common.clickOnElement(systemLevelTables.newTableButton);
    //     expect(systemLevelTables.newTableDropDownList.isDisplayed()).toBeTruthy();
    // });

    // it("Verify that selecting WBS from new table drop down list navigates to WBS creation wizard screen 1", () => {
    //     common.clickOnElement(systemLevelTables.newTableDropDownListItems.first());
    //     browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
    // });

    // it("User should be able to close the WBS creation wizard by shifting focus to Esc button and hitting ENTER on it", () => {
    //     wbsCreationWizard.escIcon.sendKeys(protractor.Key.ENTER);
    //     browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
    // });

    // it("Verify that clicking on NEW TABLE button displays the drop down options", () => {
    //     common.mouseMove(systemLevelTables.newTableButton);
    //     common.clickOnElement(systemLevelTables.newTableButton);
    //     expect(systemLevelTables.newTableDropDownList.isDisplayed()).toBeTruthy();
    // });

    // it("Verify that selecting WBS from new table drop down list navigates to WBS creation wizard screen 1", () => {
    //     common.clickOnElement(systemLevelTables.newTableDropDownListItems.first());
    //     browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
    // });

    // it("User should be able to close the WBS creation wizard by shifting focus to Esc button and hitting SPACE on it", () => {
    //     wbsCreationWizard.escIcon.sendKeys(protractor.Key.SPACE);
    //     browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
    // });

    // it("Verify that clicking on NEW TABLE button displays the drop down options", () => {
    //     common.mouseMove(systemLevelTables.newTableButton);
    //     common.clickOnElement(systemLevelTables.newTableButton);
    //     expect(systemLevelTables.newTableDropDownList.isDisplayed()).toBeTruthy();
    // });

    // it("Verify that selecting WBS from new table drop down list navigates to WBS creation wizard screen 1", () => {
    //     common.clickOnElement(systemLevelTables.newTableDropDownListItems.first());
    //     browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard1Header, jsonWBSCreationWizard.titles.page1Title);
    // });

    // it("Verify the UX of Create From Template option", () => {
    //     expect(wbsCreationWizard.createFromTemplateRadioButton.isDisplayed()).toBeTruthy();
    //     expect(wbsCreationWizard.createFromTemplateText.getText()).toBe(jsonWBSCreationWizard.expectedText.createFromTemplate);
    //     expect(wbsCreationWizard.createFromTemplateHintText.getText()).toBe(jsonWBSCreationWizard.hintText.createFromTemplate);
    // });

    // it("Verify the UX of Import Existing WBS Table option", () => {
    //     expect(wbsCreationWizard.importExistingWBSTableRadioButton.isDisplayed()).toBeTruthy();
    //     expect(wbsCreationWizard.importExistingWBSTableText.getText()).toBe(jsonWBSCreationWizard.expectedText.importExistingWBSTable);
    //     expect(wbsCreationWizard.importExistingWBSTableHintText.getText()).toBe(jsonWBSCreationWizard.hintText.importExistingWBSTable);
    // });

    // it("Verify the UX of Create Your Own option", () => {
    //     expect(wbsCreationWizard.createYourOwnRadioButton.isDisplayed()).toBeTruthy();
    //     expect(wbsCreationWizard.createYourOwnText.getText()).toBe(jsonWBSCreationWizard.expectedText.createYourOwn);
    //     expect(wbsCreationWizard.createYourOwnHintText.getText()).toBe(jsonWBSCreationWizard.hintText.createYourOwn);
    // });

    // it("By default, Create Your Own option should be in selected and other options should be in deselected state", () => {
    //     common.retrieveColor(wbsCreationWizard.createYourOwnRadioButton, "color", jsonWBSCreationWizard.colourCodeRgb.radioButtonSelectedState, jsonWBSCreationWizard.colourCodeRgba.radioButtonSelectedState);
    //     common.retrieveColor(wbsCreationWizard.importExistingWBSTableRadioButton, "color", jsonWBSCreationWizard.colourCodeRgb.radioButtonDeselectedState, jsonWBSCreationWizard.colourCodeRgba.radioButtonDeselectedState);
    //     common.retrieveColor(wbsCreationWizard.createFromTemplateRadioButton, "color", jsonWBSCreationWizard.colourCodeRgb.radioButtonDeselectedState, jsonWBSCreationWizard.colourCodeRgba.radioButtonDeselectedState);
    // });

    // it('Clicking on the next button should navigate to WBS creation page 2 from WBS creation page 1', () => {
    //     wbsCreationWizard.nextButton.click();
    //     browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard2Header, jsonWBSCreationWizard.titles.page2Title);
    // });

    // /*************************** WBS Creation Wizard 2 ************************/

    it("User should be able to close the WBS creation wizard by clicking on Esc button", () => {
        common.clickOnElement(wbsCreationWizard.escIcon);
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
        systemLevelTables.pushDuplicateWBSNameIntoAGlobalVariable();
    });

    it("Verify that clicking on NEW TABLE button displays the drop down options", () => {
        common.pageScrollBottom();
        common.clickOnElement(systemLevelTables.newTableButton);
        expect(systemLevelTables.newTableDropDownList.isDisplayed()).toBeTruthy();
    });

    it("Verify that selecting WBS from new table drop down list navigates to WBS creation wizard", () => {
        common.clickOnElement(systemLevelTables.newTableDropDownListItems);
        browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard2Header, jsonWBSCreationWizard.titles.page2Title);
    });

    it("By default, create button should be in enabled state", () => {
        expect(wbsCreationWizard.createButton.isEnabled()).toBeTruthy();
        common.retrieveColor(wbsCreationWizard.createButton, "background-color", jsonWBSCreationWizard.colourCodeRgb.ButtonEnabledState, jsonWBSCreationWizard.colourCodeRgba.ButtonEnabledState)
    });

    it("WBS name field should have a default WBS name", () => {
        expect(wbsCreationWizard.wbsNameInputText.getAttribute("ng-reflect-model")).toContain(jsonWBSCreationWizard.expectedText.defaultWBSName);
    });

    // it('Clicking on the next button to WBS creation page 2 from WBS creation page 1', () => {
    //     wbsCreationWizard.nextButton.click();
    //     browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard2Header, jsonWBSCreationWizard.titles.page2Title);
    // });

    // it("Make sure that the WBS name field does not allow duplicates", () => {
    //     common.clearTextUsingBackspace(wbsCreationWizard.wbsNameInputText, 35);
    //     browser.driver.switchTo().activeElement().sendKeys(MyGlobals.duplicateWBSName, protractor.Key.TAB);
    //     common.borderBottomRed(wbsCreationWizard.wbsNameBorderBottom);
    //     browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wbsNameErrorMsg, jsonWBSCreationWizard.errorString.duplicationErrorWBSName);
    //     expect(wbsCreationWizard.createButton.isEnabled()).toBeFalsy();
    // });

    it("User should be able to close the WBS creation wizard by shifting focus to Esc button and hitting ENTER on it", () => {
        pending("Have to update the script after setting up the default cursor focus to WBS name field");
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.ENTER);
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
    });

    it("Verify that clicking on NEW TABLE button displays the drop down options", () => {
        pending("Have to update the script after setting up the default cursor focus to WBS name field");
        common.pageScrollBottom();
        common.clickOnElement(systemLevelTables.newTableButton);
        expect(systemLevelTables.newTableDropDownList.isDisplayed()).toBeTruthy();
    });

    it("Verify that selecting WBS from new table drop down list navigates to WBS creation wizard", () => {
        pending("Have to update the script after setting up the default cursor focus to WBS name field");
        common.clickOnElement(systemLevelTables.newTableDropDownListItems);
        browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard2Header, jsonWBSCreationWizard.titles.page2Title);
    });

    // it('Clicking on the next button to WBS creation page 2 from WBS creation page 1', () => {
    //     wbsCreationWizard.nextButton.click();
    //     browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard2Header, jsonWBSCreationWizard.titles.page2Title);
    // });

    it("User should be able to close the WBS creation wizard by shifting focus to Esc button and hitting SPACE on it", () => {
        pending("Have to update the script after setting up the default cursor focus to WBS name field");
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.SPACE);
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
    });

    it("Verify that clicking on NEW TABLE button displays the drop down options", () => {
        pending("Have to update the script after setting up the default cursor focus to WBS name field");
        common.pageScrollBottom();
        common.clickOnElement(systemLevelTables.newTableButton);
        expect(systemLevelTables.newTableDropDownList.isDisplayed()).toBeTruthy();
    });

    it("Verify that selecting WBS from new table drop down list navigates to WBS creation wizard", () => {
        pending("Have to update the script after setting up the default cursor focus to WBS name field");
        common.clickOnElement(systemLevelTables.newTableDropDownListItems);
        browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard2Header, jsonWBSCreationWizard.titles.page2Title);
    });

    // it('Clicking on the next button should navigate to WBS creation page 2 from WBS creation page 1', () => {
    //     wbsCreationWizard.nextButton.click();
    //     browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wizard2Header, jsonWBSCreationWizard.titles.page2Title);
    // });

    it("By default, WBS name field should have cursor focus", () => {
        pending("Have to update the script after setting up the default cursor focus to WBS name field");
        common.borderBottomBlue(wbsCreationWizard.wbsNameBorderBottom);
    });

    it("Verify the field label of WBS name textbox", () => {
        expect(wbsCreationWizard.wbsNameFieldLabel.getText()).toBe(jsonWBSCreationWizard.fieldLabels.wbsName);
    });

    // it("By default, create button should be in enabled state", () => {
    //     expect(wbsCreationWizard.createButton.isEnabled()).toBeTruthy();
    //     common.retrieveColor(wbsCreationWizard.createButton, "background-color", jsonWBSCreationWizard.colourCodeRgb.ButtonEnabledState, jsonWBSCreationWizard.colourCodeRgba.ButtonEnabledState)
    // });

    // it("By default, previous button should be in enabled state", () => {
    //     expect(wbsCreationWizard.previousButton.isEnabled()).toBeTruthy();
    //     common.retrieveColor(wbsCreationWizard.previousButton, "background-color", jsonWBSCreationWizard.colourCodeRgb.ButtonEnabledState, jsonWBSCreationWizard.colourCodeRgba.ButtonEnabledState)
    // });

    it("Verify the content of the watermark text", () => {
        expect(wbsCreationWizard.wbsNameInputText.getAttribute("placeholder")).toBe(jsonWBSCreationWizard.fieldLabels.wbsName)
    });

    it("On entering a single character into WBS name field, Error message for minimum length has to be displayed", () => {
        common.clearTextUsingBackspace(wbsCreationWizard.wbsNameInputText, 50);
        common.ensureMinLengthErrMessageIsDisplayedOnFocusOut(wbsCreationWizard.wbsNameInputText, wbsCreationWizard.wbsNameBorderBottom, wbsCreationWizard.wbsNameErrorMsg);
    });

    it("Verify that error message thrown for minimum length is retained under WBS name field until user enters third character", () => {
        common.ensureMinLengthErrMessageIsDisplayedOnFocusOut(wbsCreationWizard.wbsNameInputText, wbsCreationWizard.wbsNameBorderBottom, wbsCreationWizard.wbsNameErrorMsg);
    });

    it("As soon as the user enters third character into the WBS name field, Error message displayed for minimum length should disappear", () => {
        common.ensureMinLengthErrorMessageDisappearsOnEnteringTheThirdCharacter(wbsCreationWizard.wbsNameInputText, wbsCreationWizard.wbsNameBorderBottom);
    });

    it("Verify that by clearing the WBS name, no error message should be displayed", () => {
        common.clearTextUsingBackspace(wbsCreationWizard.wbsNameInputText, 30);
        common.borderBottomBlue(wbsCreationWizard.wbsNameBorderBottom);
    });

    it("Make sure that leading and trailing spaces are trimmed in WBS name field", () => {
        wbsCreationWizard.wbsNameInputText.sendKeys(jsonCommon.textBoxInput.singleCharWithLeadingAndTrailingSpace);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderBottomRed(wbsCreationWizard.wbsNameBorderBottom);
        browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wbsNameErrorMsg, jsonCommon.errorString.minLength3Char);
        expect(wbsCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    it("Verify that error message for max length is displayed under WBS name field upon entering more than 35 characters", () => {
        common.clearTextUsingBackspace(wbsCreationWizard.wbsNameInputText, 4);
        wbsCreationWizard.wbsNameInputText.sendKeys(jsonCommon.textBoxInput.input36Characters);
        common.borderBottomRed(wbsCreationWizard.wbsNameBorderBottom);
        browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wbsNameErrorMsg, jsonCommon.errorString.maxLength35char);
        expect(wbsCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    it("Keystroke should be stopped at 36 upon reaching the max length", () => {
        common.ensureKeystrokeStopsOnReachingMaxLengthPlus1(wbsCreationWizard.wbsNameInputText, wbsCreationWizard.wbsNameBorderBottom, wbsCreationWizard.wbsNameErrorMsg, jsonCommon.errorString.maxLength35char, "ng-reflect-model", 36);
        expect(wbsCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    it("Verify that on clearing a 36th character, Error message displayed for max length under WBS name field should disappear", () => {
        common.clearTextUsingBackspace(wbsCreationWizard.wbsNameInputText, 1);
        common.borderBottomBlue(wbsCreationWizard.wbsNameBorderBottom);
    });

    it("WBS name field can't be blank", () => {
        common.clearTextUsingBackspace(wbsCreationWizard.wbsNameInputText, 36);
        wbsCreationWizard.wbsNameInputText.sendKeys(" ", protractor.Key.TAB);
        browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wbsNameErrorMsg, jsonCommon.errorString.blankInput);
        expect(wbsCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    it("WBS name text input field should not accept more than 35 blank spaces", () => {
        common.clearTextUsingBackspace(wbsCreationWizard.wbsNameInputText, 2);
        browser.driver.switchTo().activeElement().sendKeys(jsonWBSCreationWizard.textInput.blankSpaces);
        common.borderBottomRed(wbsCreationWizard.wbsNameBorderBottom);
        common.retrieveErrorString(wbsCreationWizard.wbsNameErrorMsg, jsonCommon.errorString.maxLength35char);
        expect(wbsCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    it("Make sure that the WBS name field accepts all the special characters", () => {
        common.clearTextUsingBackspace(wbsCreationWizard.wbsNameInputText, 36);
        wbsCreationWizard.wbsNameInputText.sendKeys(jsonCommon.textBoxInput.specialCharacters);
        common.borderBottomBlue(wbsCreationWizard.wbsNameBorderBottom);
    });

    it("Make sure that the WBS name field accepts alphanumeric characters", () => {
        common.clearTextUsingBackspace(wbsCreationWizard.wbsNameInputText, 35);
        wbsCreationWizard.wbsNameInputText.sendKeys(jsonCommon.textBoxInput.inputAlphanumeric);
        common.borderBottomBlue(wbsCreationWizard.wbsNameBorderBottom);
    });

    it("User should not be allowed to tab out of the WBS name field without entering value into it", () => {
        common.clearTextUsingBackspace(wbsCreationWizard.wbsNameInputText, 36);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderBottomRed(wbsCreationWizard.wbsNameBorderBottom);
        browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.wbsNameErrorMsg, jsonCommon.errorString.blankInput);
        expect(wbsCreationWizard.createButton.isEnabled()).toBeFalsy();
    });

    it("Verify that the user is able to enter a valid WBS name", () => {
        wbsCreationWizard.nameTheWBS();
    });

    it("Verify the WBS Hierarchy level hint text", () => {
        expect(wbsCreationWizard.wbsHierarchyHintText.getText()).toBe(jsonWBSCreationWizard.hintText.wbsHierarchyLevels)
    });

    it("Verify the field label of WBS hierarchy levels", () => {
        expect(wbsCreationWizard.wbsHierarchyFieldLabel.getText()).toBe(jsonWBSCreationWizard.fieldLabels.wbsHierarchyLevel);
    });

    it("By default, Hierarchy levels applied should be one", () => {
        expect(wbsCreationWizard.wbsHierarchyInput.getAttribute('ng-reflect-model')).toBe('1');
        common.retrieveCount(wbsCreationWizard.hierarchyLevelInputText).then(() => {
            expect(MyGlobals.retrievedCount).toBe(1);
        });
    });

    it("User should be able to increment the WBS hierarchy levels from one to seven by clicking on the plus spinner", () => {
        wbsCreationWizard.incrementOrDecrementWBSHierarchyLevels(wbsCreationWizard.plusSpinner);
    });

    it("Revert the WBS hierarchy levels to its previous value on focus out when user tries to increment the count above 7", () => {
        wbsCreationWizard.wbsNameInputText.click();
        expect(wbsCreationWizard.wbsHierarchyInput.getAttribute('ng-reflect-model')).toBe('7');
        common.borderBottomBlue(wbsCreationWizard.wbsHierarchyInputBar);
    });

    it("User should be able to decrement the WBS hierarchy levels from seven to one by clicking on the minus spinner", () => {
        wbsCreationWizard.incrementOrDecrementWBSHierarchyLevels(wbsCreationWizard.minusSpinner);
    });

    it("User should be able to increment the WBS hierarchy levels from one to seven by hitting enter key on the plus spinner", () => {
        wbsCreationWizard.incrementOrDecrementWBSHierarchyLevelsThroughKeyboard(wbsCreationWizard.wbsHierarchyInput, protractor.Key.ENTER, wbsCreationWizard.plusSpinner);
    });

    it("Revert the WBS hierarchy levels to its previous value on focus out when user tries to increment the count above 7", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        expect(wbsCreationWizard.wbsHierarchyInput.getAttribute('ng-reflect-model')).toBe('7');
        common.borderBottomBlue(wbsCreationWizard.wbsHierarchyInputBar);
    });

    it("User should be able to decrement the WBS hierarchy levels from seven to one by hitting enter key on the minus spinner", () => {
        wbsCreationWizard.incrementOrDecrementWBSHierarchyLevelsThroughKeyboard(wbsCreationWizard.wbsNameInputText, protractor.Key.ENTER, wbsCreationWizard.minusSpinner);
    });

    it("User should be able to increment the WBS hierarchy levels from one to seven by hitting spacebar key on the plus spinner", () => {
        wbsCreationWizard.incrementOrDecrementWBSHierarchyLevelsThroughKeyboard(wbsCreationWizard.wbsHierarchyInput, protractor.Key.SPACE, wbsCreationWizard.plusSpinner);
    });

    it("Revert the WBS hierarchy levels to its previous value on focus out when user tries to increment the count above 7", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        expect(wbsCreationWizard.wbsHierarchyInput.getAttribute('ng-reflect-model')).toBe('7');
        common.borderBottomBlue(wbsCreationWizard.wbsHierarchyInputBar);
    });

    it("User should be able to decrement the WBS hierarchy levels from seven to one by hitting spacebar key on the minus spinner", () => {
        wbsCreationWizard.incrementOrDecrementWBSHierarchyLevelsThroughKeyboard(wbsCreationWizard.wbsNameInputText, protractor.Key.SPACE, wbsCreationWizard.minusSpinner);
    });

    it("WBS hierarchy levels should be inline editable", () => {
        wbsCreationWizard.wbsHierarchyLevelsShouldBeInlineEditable(7);
    });

    it("Least applicable hierarchy level should be one", () => {
        wbsCreationWizard.wbsHierarchyInput.click();
        wbsCreationWizard.editWBSHierarchyLevels(0);
    });

    it("User should be allowed to shift tab focus from the minus spinner to the text input area and edit the hierarchy levels", () => {
        // browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
        browser.driver.switchTo().activeElement().click();
        wbsCreationWizard.editWBSHierarchyLevels(6);
    });

    it("Maximum applicable hierarchy level should be 7 upon editing the WBS hierarchy levels", () => {
        wbsCreationWizard.wbsHierarchyInput.click();
        wbsCreationWizard.editWBSHierarchyLevels(9);
    });

    // it("WBS hierarchy levels should accept only numbers", () => {
    //     wbsCreationWizard.unsupportedCharCostCategory(wbsCreationWizard.wbsHierarchyInput, '6');
    // });

    it("Max length of WBS hierarchy level text input area should be 1", () => {
        wbsCreationWizard.maxLengthOFWBSHierarchyLevelsTextInputAreaIsOne();
    });

    it("Existing value should be retained even if the user clears the value and tabs out of the WBS hierarchy levels", () => {
        common.clearTextUsingBackspace(wbsCreationWizard.wbsHierarchyInput, 1);
        common.borderBottomBlue(wbsCreationWizard.wbsHierarchyInputBar);
        wbsCreationWizard.wbsNameInputText.click().then(() => {
            expect(wbsCreationWizard.wbsHierarchyInput.getAttribute('ng-reflect-model')).toBe('1');
        });
    });

    it("Newly added hierarchy level textbox should have the cursor focus", () => {
        wbsCreationWizard.plusSpinner.click();
        common.borderBottomBlue(wbsCreationWizard.hierarchyLevelTextBoxes.get(1));
        expect(wbsCreationWizard.hierarchyLevelInputText.count()).toEqual(2);
    });

    it("Hierarchy level textboxes should be user editable", () => {
        wbsCreationWizard.levelNameTextInputFieldShouldBeUserEditable(0, jsonWBSCreationWizard.expectedText.defaultLevelNames[1], jsonWBSCreationWizard.expectedText.defaultLevelNames[1], 1, 8);
    });

    it("Duplicate WBS level should not permitted", () => {
        wbsCreationWizard.ensureDuplicateWBSLevelNotPermitted(wbsCreationWizard.hierarchyLevelTextBoxes.first(), wbsCreationWizard.hierarchyLevelInputError.first());
    });

    it("User should be allowed to decrement the hierarchy level by clicking on the minus spinner when there is an error message in any of the hierarchy level", () => {
        wbsCreationWizard.decrementALevel(1);
        common.borderBottomWhite(wbsCreationWizard.hierarchyLevelTextBoxes.first());
        wbsCreationWizard.ensureCreateBtnSpinnersAndWBSHierarchyInputAreEnabled();
        expect(wbsCreationWizard.hierarchyLevelInputText.first().getAttribute("ng-reflect-model")).toBe(jsonWBSCreationWizard.expectedText.defaultLevelNames[1]);
    });

    it("Check for level name uniqueness has to be made as soon as the user clicks on the plus spinner", () => {
        wbsCreationWizard.addNewLevel(2, 1, jsonWBSCreationWizard.expectedText.defaultLevelNames[1]);
        wbsCreationWizard.ensureDuplicateWBSLevelNotPermitted(wbsCreationWizard.hierarchyLevelTextBoxes.get(1), wbsCreationWizard.hierarchyLevelInputError.first());
    });

    it("User should be allowed to increment the hierarchy level when there is an error in any of the hierarchy level textboxes", () => {
        wbsCreationWizard.addNewLevel(3, 2, jsonWBSCreationWizard.expectedText.defaultLevelNames[2]);
        wbsCreationWizard.ensureDuplicateWBSLevelNotPermitted(wbsCreationWizard.hierarchyLevelTextBoxes.get(1), wbsCreationWizard.hierarchyLevelInputError.first());
    });

    it("User should be allowed to decrement the hierarchy level by shifting the tab focus to the minus spinner when there is an error in any of the hierarchy level textboxes", () => {
        // browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.ENTER)
        wbsCreationWizard.decrementALevel(2);
        wbsCreationWizard.decrementALevel(1);
        common.borderBottomWhite(wbsCreationWizard.hierarchyLevelTextBoxes.first());
        wbsCreationWizard.ensureCreateBtnSpinnersAndWBSHierarchyInputAreEnabled();
        expect(wbsCreationWizard.hierarchyLevelInputText.first().getAttribute("ng-reflect-model")).toBe(jsonWBSCreationWizard.expectedText.defaultLevelNames[1]);
    });

    it("Upon clearing the existing name, revert to the dafault level name on focus out", () => {
        common.clearTextUsingBackspace(wbsCreationWizard.hierarchyLevelInputText.get(0), 8);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.retrieveElementAttributeValueAndCompareItWithExpected(wbsCreationWizard.hierarchyLevelInputText.get(0), "ng-reflect-model", jsonWBSCreationWizard.expectedText.defaultLevelNames[0])
    });

    it("Check for level name uniqueness has to be made when the user enters a numeric input and tabs out of it", async () => {
        await wbsCreationWizard.addNewLevel(2, 1, jsonWBSCreationWizard.expectedText.defaultLevelNames[1]);
        wbsCreationWizard.duplicateLevelNameCheckInNumericInput();
    });

    it("User should be allowed to access other level name text input fields when there is an error in the level name container", () => {
        wbsCreationWizard.ensureFocusIsNotRetainedWhenThereIsAFieldError();
    });

    it("Make sure that the WBS name field does not allow duplicates", () => {
        common.clearTextUsingBackspace(wbsCreationWizard.wbsNameInputText, 35);
        browser.driver.switchTo().activeElement().sendKeys(MyGlobals.duplicateWBSName, protractor.Key.TAB);
        common.borderBottomRed(wbsCreationWizard.wbsNameBorderBottom);
        common.retrieveErrorString(wbsCreationWizard.wbsNameErrorMsg, jsonWBSCreationWizard.errorString.duplicationErrorWBSName);
        wbsCreationWizard.verifyTheStateOfCreateBtnSpinnersWBSHierarchyInputWhenThereIsAnError();
    });

    it("User should be allowed to edit the WBS name even when there is an error in the hierarchy level container", () => {
        wbsCreationWizard.nameTheWBS();
    });

    it("Leading and trailing spaces should be trimmed as soon as the user tabs out of hierarchy level textbox", () => {
        expect(wbsCreationWizard.wbsNameInputText.getAttribute("ng-reflect-model")).toBe(MyGlobals.newlyCreatedWBSName);
        wbsCreationWizard.levelNameTextInputFieldShouldBeUserEditable(1, jsonWBSCreationWizard.textInput.leadingAndTrailingSpace, jsonWBSCreationWizard.expectedText.defaultLevelNames[3], 2)
        wbsCreationWizard.ensureDuplicateWBSLevelNotPermitted(wbsCreationWizard.hierarchyLevelTextBoxes.get(1), wbsCreationWizard.hierarchyLevelInputError.first());
    });

    it("Hierarchy level names should be case insensitive", () => {
        wbsCreationWizard.levelNameTextInputFieldShouldBeUserEditable(1, jsonWBSCreationWizard.textInput.caseInsensitive, jsonWBSCreationWizard.expectedText.caseInsensitiveLevelName, 2, 6);
        wbsCreationWizard.ensureDuplicateWBSLevelNotPermitted(wbsCreationWizard.hierarchyLevelTextBoxes.get(1), wbsCreationWizard.hierarchyLevelInputError.first());
    });

    it("User should be able to access the wbs hierarchy numeric input when there is an error message in any of the hierarchy level textboxes", () => {
        wbsCreationWizard.wbsHierarchyInput.click();
        wbsCreationWizard.editWBSHierarchyLevels(1);
        wbsCreationWizard.ensureCreateBtnSpinnersAndWBSHierarchyInputAreEnabled();
    });

    it("Each newly added hierarchy level text input box should have a default level name", () => {
        wbsCreationWizard.newlyAddedLevelsShouldHaveDefaultLevelNames();
    });

    it("Hierarchy level text input field can be 35 characters long", () => {
        common.clearTextUsingBackspace(wbsCreationWizard.hierarchyLevelInputText.first(), 8);
        browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.input35Characters);
        common.borderBottomBlue(wbsCreationWizard.hierarchyLevelTextBoxes.first());
    });

    it("Hierarchy level text input field must be no more than 35 characters long", () => {
        browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.singleChar);
        common.borderBottomRed(wbsCreationWizard.hierarchyLevelTextBoxes.first());
        browserWaitHelper.waitForTextToBePresentInElement(wbsCreationWizard.hierarchyLevelInputError.first(), jsonCommon.errorString.maxLength35char);
        wbsCreationWizard.verifyTheStateOfCreateBtnSpinnersWBSHierarchyInputWhenThereIsAnError();
    });

    it("Keystroke should be stopped at 36 upon reaching the max length", () => {
        common.ensureKeystrokeStopsOnReachingMaxLengthPlus1(wbsCreationWizard.hierarchyLevelInputText.first(), wbsCreationWizard.hierarchyLevelTextBoxes.first(), wbsCreationWizard.hierarchyLevelInputError.first(), jsonCommon.errorString.maxLength35char, "ng-reflect-model", 36);
        wbsCreationWizard.verifyTheStateOfCreateBtnSpinnersWBSHierarchyInputWhenThereIsAnError();
    });

    it("Max length error message should disappear upon clearing the 36th character", () => {
        common.clearTextUsingBackspace(wbsCreationWizard.hierarchyLevelInputText.first(), 1);
        common.borderBottomBlue(wbsCreationWizard.hierarchyLevelTextBoxes.first());
        wbsCreationWizard.ensureCreateBtnSpinnersAndWBSHierarchyInputAreEnabled();
    });

    it("Hierarchy level text input field should not accept more than 35 blank spaces", () => {
        common.clearTextUsingBackspace(wbsCreationWizard.hierarchyLevelInputText.get(1), 8);
        browser.driver.switchTo().activeElement().sendKeys(jsonWBSCreationWizard.textInput.blankSpaces);
        common.borderBottomRed(wbsCreationWizard.hierarchyLevelTextBoxes.get(1));
        common.retrieveErrorString(wbsCreationWizard.hierarchyLevelInputError, jsonCommon.errorString.maxLength35char);
        wbsCreationWizard.verifyTheStateOfCreateBtnSpinnersWBSHierarchyInputWhenThereIsAnError();
    });

    it("Hierarchy level text input field should accept alphanumeric text", () => {
        wbsCreationWizard.levelNameTextInputFieldShouldBeUserEditable(1, jsonCommon.textBoxInput.inputAlphanumeric, jsonCommon.textBoxInput.inputAlphanumeric, 2, 36);
        common.borderBottomWhite(wbsCreationWizard.hierarchyLevelTextBoxes.get(1));
    });

    it("Hierarchy level text input field should accept all the special characters", () => {
        wbsCreationWizard.levelNameTextInputFieldShouldBeUserEditable(2, jsonCommon.textBoxInput.specialCharacters, jsonCommon.textBoxInput.specialCharacters, 3, 8);
        common.borderBottomWhite(wbsCreationWizard.hierarchyLevelTextBoxes.get(2));
    });
});