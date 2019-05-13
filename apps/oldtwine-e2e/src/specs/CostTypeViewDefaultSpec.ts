import { protractor, browser } from 'protractor'
import { DashboardPage } from '../pageObjects/dashboardPage'
import { LoginPage } from '../pageObjects/loginPage'
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { Libraries } from "../pageObjects/librariesPage";
import { SystemLevelTables } from '../pageObjects/systemLevelTable';
import { CostTypeTable } from '../pageObjects/costTypeViewDefaultPage';
import { Common } from "../utils/common.util";

const loginPage = new LoginPage();
const params = browser.params;
const common = new Common();
const dashboardPage = new DashboardPage();
const browserWaitHelper = new BrowserWaitHelper();
const navigationHelper = new NavigationHelper();
const libraries = new Libraries();
const systemLevelTables = new SystemLevelTables();
const costTypeTable = new CostTypeTable();

const jsonCommonData = require('../testData/commonData.json')
const jsonCompanyDivisions = require('../testData/divisionsCompanySettingsData.json');
const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');
const jsonCostTypesTable = require('../testData/costTypeViewDefaultData.json');


describe("Verify Cost Types page and table ", () => {

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed).toBeTruthy();
    })

    it("User should be able to navigate to cost libraries landing page from dashboard page", () => {
        navigationHelper.navigateToCostLibrariesPage();
    })

    it("Verify the presence of header in cost library landing page", () => {
        expect(libraries.librariesHeader.getText()).toBe(jsonSystemLevelTable.systemLevelTableComponents.pageHeader);
    })

    it('Verify the presence of title in System-Level Tables section', () => {
        expect(libraries.costLibrarySectionHeader.getText()).toBe(jsonSystemLevelTable.systemLevelTableComponents.sectionheader1);
    })

    it('Verify whether icon changes from collapsed state to expanded state while clicking', () => {
        browser.actions().mouseMove(systemLevelTables.tableRow1GridIcon).perform();
        expect(systemLevelTables.tableRow1GridIcon.getAttribute("icon")).toBe("common:expand");
        systemLevelTables.tableRow1GridIcon.click();
    })

    it('Click on cost type table to navigate to its respective page', () => {
        browser.actions().mouseMove(systemLevelTables.tableRow1Submenu).perform();
        systemLevelTables.tableRow1Submenu.click();
        expect(systemLevelTables.costTypesCrumb.isDisplayed()).toBeTruthy();
        expect(systemLevelTables.costTypesCrumb.getText()).toBe(jsonSystemLevelTable.costTypePageHeaders.costTypesHeader);
        });

    it("Verify the presence of header in cost library landing page", () => {
        expect(libraries.librariesHeader.getText()).toBe(jsonSystemLevelTable.systemLevelTableComponents.pageHeader);
    })

    it('Verift the presence of cost type bread crumb', () => {
        expect(systemLevelTables.costTypesCrumb.isDisplayed()).toBeTruthy();
        expect(systemLevelTables.costTypesCrumb.getCssValue("color")).toBe(jsonCostTypesTable.color.costTypeBreadCrumbColor);
        expect(systemLevelTables.costTypesCrumb.getText()).toBe(jsonSystemLevelTable.costTypePageHeaders.costTypesHeader);
        expect(systemLevelTables.costTypesHeader.isDisplayed()).toBeTruthy();
        expect(systemLevelTables.costTypesHeader.getText()).toBe(jsonSystemLevelTable.costTypePageHeaders.costTypeTableHeader);
    })

    it('Verift the presence of cost type table coloum headers', () => {
        expect(costTypeTable.columnHeaders.isDisplayed()).toBeTruthy();
        expect(costTypeTable.columnHeaders.get(0).getText()).toBe(jsonCostTypesTable.expectedText.costCategoryText);
        expect(costTypeTable.columnHeaders.get(1).getText()).toBe(jsonCostTypesTable.expectedText.costType);
        expect(costTypeTable.columnHeaders.get(2).getText()).toBe(jsonCostTypesTable.expectedText.dateModified);
    })

    it('Verify that each cost category row has more icon', () => {
        costTypeTable.moreButton.each((item) => {
            browser.actions().mouseMove(item).perform();
            expect(item.isDisplayed()).toBeTruthy();
        })
    })

    it("Verify that the user is able to access more drop down by clicking on More Icon", () => {
        costTypeTable.moreButton.first().click();
        expect(costTypeTable.moreButtonDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the more drop down by clicking on the More Icon once again", () => {
        costTypeTable.moreButton.first().click();
    })

    it("Verify that the user is able to access more drop down by hitting ENTER key when More Icon has focus", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.ENTER);
        expect(costTypeTable.moreButtonDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the more drop down by hitting ENTER key when More Icon has focus", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.ENTER);
    })

    it("Verify that the user is able to access more drop down by hitting SPACE key when More Icon has focus", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.SPACE);
        expect(costTypeTable.moreButtonDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the more drop down by hitting SPACE key when More Icon has focus", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.SPACE);
    })

    it("Verify that the user is able to get rid of the More drop down by clicking away from it", () => {
        costTypeTable.moreButton.first().click();
        expect(costTypeTable.moreButtonDropDownList.isDisplayed()).toBeTruthy();
        systemLevelTables.costLibrariesPageHeader.click();
    })

    it("Verify the more drop down menu item\'s content", () => {
        common.compareDropDownMenuItemsWithExpectedListItems(costTypeTable.moreButton.first(), costTypeTable.moreButtonDropDownList, costTypeTable.moreButtonDropDownListItems, jsonCostTypesTable.dropDownListItems.moreButtonDropDownListItems)
    })

    it("Verify that the user is able to select more drop down option through keyboard action", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.TAB, protractor.Key.ENTER)
    })

    it("Verify that the user is able to navigate through the drop-down list items using arrow down key and select an option from the drop down", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.ENTER, protractor.Key.DOWN, protractor.Key.ENTER)
   })

    it('Verify whether on-hovering over COST TYPES breadcrumb, it should change to display its linked status', () => {
        browser.actions().mouseMove(costTypeTable.costTypesBreadCrumb).perform();
        expect(costTypeTable.costTypesBreadCrumb.getAttribute("href")).toContain(jsonCostTypesTable.HTMLAttributeValues.ngReflectRouterLink);
    })

    it('Verify that on clicking "COST TYPES" breadcrumb it should take the user to libraries landing page and Cost types under system level table should be in expanded state', () => {
        common.clickOnElement(costTypeTable.costTypesBreadCrumb);
        expect(libraries.costLibrarySectionHeader.getText()).toBe(jsonSystemLevelTable.systemLevelTableComponents.sectionheader1);
        browser.actions().mouseMove(systemLevelTables.tableRow1Submenu).perform();
        expect(systemLevelTables.tableRow1Submenu.getText()).toBe(jsonCostTypesTable.expectedText.costTypeTableText);
    })

    it('Verify that whether the expand/collapse icon changes from collapsed state to expanded state while clicking', () => {
        browser.actions().mouseMove(systemLevelTables.tableRow1GridIcon).perform();
        expect(systemLevelTables.tableRow1GridIcon.getAttribute("icon")).toBe("common:expand");
        systemLevelTables.tableRow1GridIcon.click();
    })

    it('Click on cost type table to navigate to its respective page', () => {
        systemLevelTables.tableRow1Submenu.click();
        expect(systemLevelTables.costTypesCrumb.isDisplayed()).toBeTruthy();
        expect(systemLevelTables.costTypesCrumb.getText()).toBe(jsonSystemLevelTable.costTypePageHeaders.costTypesHeader);
        expect(systemLevelTables.costTypesHeader.isDisplayed()).toBeTruthy();
        expect(systemLevelTables.costTypesHeader.getText()).toBe(jsonSystemLevelTable.costTypePageHeaders.costTypeTableHeader);
      });

    it('Verify that clicking on cost category input field changes to display its edit status', () => {
        costTypeTable.costCategoryInputField.click();
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('Verify that clearing the text field and pressing the tab key should display the error', () => {
        common.deleteText(costTypeTable.costCategoryInputField);
        browser.actions().sendKeys(protractor.Key.TAB).perform();
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.blankInput);
        common.borderbottomred(costTypeTable.costCategoryField);
    })

    it('On entering a single character into cost category field, Error message for minimum length has to be displayed', () => {
        common.clearTextFieldAndInputText(costTypeTable.costCategoryInputField, jsonCompanyDivisions.companyDivisionsTextInput.singleCharacter);
        browser.actions().sendKeys(protractor.Key.TAB).perform();
        common.borderbottomred(costTypeTable.costCategoryField);
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.minLength3Char);
    })

    it("Verify that error message thrown for minimum length is retained under cost category field until user enters third character", () => {
        costTypeTable.costCategoryInputField.sendKeys(jsonCommonData.textBoxInput.singleChar);
        browser.actions().sendKeys(protractor.Key.TAB).perform();
        common.borderbottomred(costTypeTable.costCategoryField);
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.minLength3Char);
    })

    it("As soon as the user enters third character into the cost category field, Error message displayed for minimum length should disappear", () => {
        costTypeTable.costCategoryInputField.sendKeys(jsonCommonData.textBoxInput.singleChar);
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('On entering a maximum character into cost category field, Error message for maximum length has to be displayed', () => {
        common.clearTextFieldAndInputText(costTypeTable.costCategoryInputField, jsonCommonData.textBoxInput.input31Characters);
        common.borderbottomred(costTypeTable.costCategoryField);
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCostTypesTable.errorString.maxLength30char);
    })

    it("Verify that on clearing a 31th character, Error message displayed for max length under cost category field should disappear", () => {
        costTypeTable.costCategoryInputField.sendKeys(protractor.Key.BACK_SPACE);
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it("Verify that by clearing the cost library name, no error message should be displayed", () => {
        common.deleteText(costTypeTable.costCategoryInputField);
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('Maximum number of characters accepted by Cost Category field is 30', () => {
        common.clearTextFieldAndInputText(costTypeTable.costCategoryInputField, jsonCommonData.textBoxInput.input30Characters);
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('Cost Category field should read alphanumeric characters', () => {
        common.clearTextFieldAndInputText(costTypeTable.costCategoryInputField, jsonCommonData.textBoxInput.inputAlphanumeric);
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('Verify that the tooltip is displayed for cost category name on hover', () => {
        expect(costTypeTable.costCategoryInputField.getAttribute("title")).toBe(jsonCommonData.textBoxInput.inputAlphanumeric);
    })

    it('Cost Category field should read some of the specified special characters', () => {
        common.clearTextFieldAndInputText(costTypeTable.costCategoryInputField, jsonCompanyDivisions.companyDivisionsTextInput.acceptedSplCharacters);
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('Error message should be displayed when the user enters unsupported characters in Cost Category field', () => {
        common.deleteText(costTypeTable.costCategoryInputField);
        costTypeTable.unsupportedCharCostCategory();
    })

    it('Verify that the lengthy cost category name gets truncated with ellipsis', () => {
        expect(costTypeTable.costCategoryInputField.getCssValue("text-overflow")).toBe(jsonCompanyDivisions.companyDivisionsTextInput.ellipSis);
    })

    it('Lengthy cost category name should not overlap with the cost type drop down', () => {
        expect(costTypeTable.costCategoryInputField.getCssValue("overflow")).toBe(jsonCommonData.getCssValue.overFlow);
    })

    it('User should be able to enter a valid cost category name', () => {
        common.clearTextFieldAndInputText(costTypeTable.costCategoryInputField, common.fnRandomChar());
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it("Verify that the user is able to access drop down by clicking on Cost type drop down", () => {
        browser.actions().mouseDown(costTypeTable.costTypeDropDown).perform();
        // browser.actions().sendKeys(protractor.Key.ENTER).perform();
        expect(costTypeTable.costTypeDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the drop down by clicking on the Cost type once again", () => {
        costTypeTable.costTypeDropDown.click();
    })

    it("Verify that the user is able to access drop down by hitting ENTER key when Cost type has focus", () => {
        costTypeTable.costCategoryInputField.click();
        browser.actions().sendKeys(protractor.Key.TAB).perform();
        browser.actions().sendKeys(protractor.Key.ENTER).perform();
        expect(costTypeTable.costTypeDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the drop down by hitting ENTER key when Cost type has focus", () => {
        browser.actions().sendKeys(protractor.Key.ENTER).perform();
    })

    it("Verify that the user is able to access drop down by hitting SPACE key when Cost type has focus", () => {
        costTypeTable.costCategoryInputField.click();
        browser.actions().sendKeys(protractor.Key.TAB).perform();
        browser.actions().sendKeys(protractor.Key.SPACE).perform();
        expect(costTypeTable.costTypeDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the drop down by hitting SPACE key when has focus", () => {
        browser.actions().sendKeys(protractor.Key.SPACE).perform();
    })

    it("Verify that the user is able to get rid of the Cost type drop down by clicking away from it", () => {
        costTypeTable.costTypeDropDown.click();
        expect(costTypeTable.costTypeDropDownList.isDisplayed()).toBeTruthy();
        systemLevelTables.costLibrariesPageHeader.click();
    })

    it("Verify the Cost type drop down menu item\'s content", () => {
        common.compareDropDownMenuItemsWithExpectedListItems(costTypeTable.costTypeDropDown, costTypeTable.costTypeDropDownList, costTypeTable.costTypeDropDownListItems, jsonCostTypesTable.dropDownListItems.costTypeDropDownListItems)
    })

    it("Clicking on a dropdown list item, should populate the selected value in the appropriate cost type drop down.", () => {
        costTypeTable.costTypeDropDown.click().then(() => {
            costTypeTable.costTypeDropDownListItemOther.click().then(() => {
                expect(costTypeTable.costTypeDropDownNameRow1.getText()).toBe(jsonCostTypesTable.expectedText.otherText);
            })
        })
    })

    it("On hovering over each suggestion box in the dropdown should change colour.", () => {
        costTypeTable.costTypeDropDown.click().then(() => {
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN).then(() => {
                expect(costTypeTable.costTypeDropDownListItemsColor.get(0).getCssValue("background-color")).toBe(jsonCostTypesTable.color.costTypeDropDownListItemsColor);
            })
        })
    })

    it("Ensure that the user is able to navigate through the drop down list items using keyboard arrow keys", () => {
        common.accessingDropDownListItemsUsingArrowKeys(costTypeTable.costTypeDropDown, costTypeTable.costTypeDropDownListItems);
    })

    it("Verify that the user should be able to select all the cost type dropdown list items", () => {
        common.validateAccessibilityOfDropDownListItems(costTypeTable.costTypeDropDown, costTypeTable.costTypeDropDownListItems);
    })

    it("Verify that the user should be able to select the cost type dropdown list items by Keyboard Enter keys", () => {
        costTypeTable.costTypeDropDown.sendKeys(protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER)
    })

    it("Verify that the user should be able to select the cost type dropdown list items by Keyboard Space keys", () => {
        costTypeTable.costTypeDropDown.sendKeys(protractor.Key.SPACE, protractor.Key.ARROW_DOWN, protractor.Key.SPACE)
    })

    xit('Make sure that the more button has only duplicate option when the cost category row count is less than 1', () => {
        costTypeTable.deleteAllCostCategory();
        costTypeTable.verifyDeleteAndDuplicateOption();
    })

    
})