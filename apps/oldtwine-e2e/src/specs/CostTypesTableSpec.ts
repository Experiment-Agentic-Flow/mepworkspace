import { protractor, browser } from 'protractor'
import { DashboardPage } from '../pageObjects/dashboardPage'
import { LoginPage } from '../pageObjects/loginPage'
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { Libraries } from "../pageObjects/librariesPage";
import { SystemLevelTables } from '../pageObjects/systemLevelTable';
import { CostTypeTable } from '../pageObjects/costTypesTablePage';
import { Common } from "../utils/common.util";
import { MyGlobals } from '../../globals';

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
const jsonCostTypesTable = require('../testData/costTypesTableData.json');


describe("Verify Cost Types page and table ", () => {

    beforeEach(() => {
        common.Init();
    });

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
        browser.actions().mouseMove(systemLevelTables.tableRow3).perform();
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

    it("Verify the presence of header in cost types landing page", () => {
        expect(libraries.librariesHeader.getText()).toBe(jsonSystemLevelTable.systemLevelTableComponents.pageHeader);
    })

    it('Verify the presence of cost type bread crumb', () => {
        expect(systemLevelTables.costTypesCrumb.isDisplayed()).toBeTruthy();
        expect(systemLevelTables.costTypesCrumb.getCssValue("color")).toBe(jsonCostTypesTable.color.costTypeBreadCrumbColor);
        expect(systemLevelTables.costTypesCrumb.getText()).toBe(jsonSystemLevelTable.costTypePageHeaders.costTypesHeader);
        expect(systemLevelTables.costTypesHeader.isDisplayed()).toBeTruthy();
        expect(systemLevelTables.costTypesHeader.getText()).toBe(jsonSystemLevelTable.costTypePageHeaders.costTypeTableHeader);
    })

    it('Verify the presence of cost type table column headers', () => {
        expect(costTypeTable.columnHeaders.isDisplayed()).toBeTruthy();
        expect(costTypeTable.columnHeaders.get(0).getText()).toBe(jsonCostTypesTable.expectedText.costCategoryColumn);
        expect(costTypeTable.columnHeaders.get(1).getText()).toBe(jsonCostTypesTable.expectedText.costTypeColumn);
        expect(costTypeTable.columnHeaders.get(2).getText()).toBe(jsonCostTypesTable.expectedText.dateModifiedColumn);
    })

    it('Verify that each cost category row has more icon', () => {
        costTypeTable.moreButton.each((item) => {
            browser.actions().mouseMove(item).perform();
            expect(item.isDisplayed()).toBeTruthy();
        })
    })

    it("Verify that the user is able to access more drop down by clicking on More Icon", () => {
        costTypeTable.moreButton.first().click();
        expect(costTypeTable.moreButtonDropDownList.first().isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the more drop down by clicking on the More Icon once again", () => {
        costTypeTable.moreButton.first().click();
    })

    it("Verify that the user is able to access more drop down by hitting ENTER key when More Icon has focus", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.ENTER);
        expect(costTypeTable.moreButtonDropDownList.first().isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the more drop down by hitting ENTER key when More Icon has focus", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.ENTER);
    })

    it("Verify that the user is able to access more drop down by hitting SPACE key when More Icon has focus", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.SPACE);
        expect(costTypeTable.moreButtonDropDownList.first().isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the more drop down by hitting SPACE key when More Icon has focus", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.SPACE);
    })

    it("Verify that the user is able to access more drop down by hitting Arrow Down key when More Icon has focus", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.ARROW_DOWN);
        expect(costTypeTable.moreButtonDropDownList.first().isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the more drop down by hitting SPACE key when More Icon has focus", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.SPACE);
    })

    it("Verify that the user is able to get rid of the More drop down by clicking away from it", () => {
        costTypeTable.moreButton.first().click();
        expect(costTypeTable.moreButtonDropDownList.first().isDisplayed()).toBeTruthy();
        systemLevelTables.costLibrariesPageHeader.click();
    })

    it("Verify the more drop down menu item\'s content", () => {
        common.compareDropDownMenuItemsWithExpectedListItems(costTypeTable.moreButton.first(), costTypeTable.moreButtonDropDownList.first(), costTypeTable.moreButtonDropDownListItems, jsonCostTypesTable.dropDownListItems.moreButtonDropDownListItems)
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

    it('Verify that on clicking "COST TYPES" breadcrumb it should take the user to libraries landing page and the Cost types under system level table should be in expanded state', () => {
        common.clickOnElement(costTypeTable.costTypesBreadCrumb);
        expect(libraries.costLibrarySectionHeader.getText()).toBe(jsonSystemLevelTable.systemLevelTableComponents.sectionheader1);
        browser.actions().mouseMove(systemLevelTables.tableRow1Submenu).perform();
        expect(systemLevelTables.tableRow1Submenu.getText()).toBe(jsonCostTypesTable.expectedText.costTypeHeader);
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
        costTypeTable.costCategoryInputField.first().click();
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('Verify that clearing the text field and pressing the tab key should display the error', () => {
        common.deleteText(costTypeTable.costCategoryInputField.first());
        browser.actions().sendKeys(protractor.Key.TAB).perform();
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.blankInput);
        common.borderbottomred(costTypeTable.costCategoryField);
    })

    it('On entering a single character into cost category field, Error message for minimum length has to be displayed', () => {
        common.clearTextFieldAndInputText(costTypeTable.costCategoryInputField.first(), jsonCompanyDivisions.companyDivisionsTextInput.singleCharacter);
        browser.actions().sendKeys(protractor.Key.TAB).perform();
        common.borderbottomred(costTypeTable.costCategoryField);
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.minLength3Char);
    })

    it("Verify that error message thrown for minimum length is retained under cost category field until user enters third character", () => {
        costTypeTable.costCategoryInputField.first().sendKeys(jsonCommonData.textBoxInput.singleChar);
        browser.actions().sendKeys(protractor.Key.TAB).perform();
        common.borderbottomred(costTypeTable.costCategoryField);
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.minLength3Char);
    })

    it("As soon as the user enters third character into the cost category field, Error message displayed for minimum length should disappear", () => {
        costTypeTable.costCategoryInputField.first().sendKeys(jsonCommonData.textBoxInput.singleChar);
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('On entering a maximum character into cost category field, Error message for maximum length has to be displayed', () => {
        common.clearTextFieldAndInputText(costTypeTable.costCategoryInputField.first(), jsonCommonData.textBoxInput.input31Characters);
        common.borderbottomred(costTypeTable.costCategoryField);
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCostTypesTable.errorString.maxLengthError);
    })

    it("Verify that on clearing a 31th character, Error message displayed for max length under cost category field should disappear", () => {
        costTypeTable.costCategoryInputField.first().sendKeys(protractor.Key.BACK_SPACE);
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it("Verify that by clearing the cost category name, no error message should be displayed", () => {
        common.deleteText(costTypeTable.costCategoryInputField.first());
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('Maximum number of characters accepted by Cost Category field is 30', () => {
        common.clearTextFieldAndInputText(costTypeTable.costCategoryInputField.first(), jsonCommonData.textBoxInput.input30Characters);
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('Cost Category field should read alphanumeric characters', () => {
        common.clearTextFieldAndInputText(costTypeTable.costCategoryInputField.first(), jsonCommonData.textBoxInput.inputAlphanumeric);
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('Verify that the tooltip is displayed for cost category name on hover', () => {
        expect(costTypeTable.costCategoryInputField.first().getAttribute("title")).toBe(jsonCommonData.textBoxInput.inputAlphanumeric);
    })

    it('Cost Category field should read some of the specified special characters', () => {
        common.clearTextFieldAndInputText(costTypeTable.costCategoryInputField.first(), jsonCompanyDivisions.companyDivisionsTextInput.acceptedSplCharacters);
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('Error message should be displayed when the user enters unsupported characters in Cost Category field', () => {
        common.deleteText(costTypeTable.costCategoryInputField.first());
        costTypeTable.unsupportedCharCostCategory(costTypeTable.costCategoryInputField.first(), costTypeTable.costCategoryError);
    })

    it('Verify that the lengthy cost category name gets truncated with ellipsis', () => {
        expect(costTypeTable.costCategoryInputField.first().getCssValue("text-overflow")).toBe(jsonCompanyDivisions.companyDivisionsTextInput.ellipSis);
    })

    it('Lengthy cost category name should not overlap with the cost type drop down', () => {
        expect(costTypeTable.costCategoryInputField.first().getCssValue("overflow")).toBe(jsonCommonData.getCssValue.overFlow);
    })

    it('User should be able to enter a valid cost category name', () => {
        common.clearTextFieldAndInputText(costTypeTable.costCategoryInputField.first(), common.fnRandomChar());
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it("Verify that the user is able to access drop down by clicking on Cost type drop down", () => {
        costTypeTable.costTypeDropDown.first().click();
        expect(costTypeTable.costTypeDropDownList.first().isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the drop down by clicking on the Cost type once again", () => {
        costTypeTable.costTypeDropDown.first().click();
    })

    it("Verify that the user is able to access drop down by hitting ENTER key when Cost type has focus", () => {
        costTypeTable.costCategoryInputField.first().click();
        browser.actions().sendKeys(protractor.Key.TAB).perform();
        browser.actions().sendKeys(protractor.Key.ENTER).perform();
        expect(costTypeTable.costTypeDropDownList.first().isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the drop down by hitting ENTER key when Cost type has focus", () => {
        browser.actions().sendKeys(protractor.Key.ENTER).perform();
    })

    it("Verify that the user is able to access drop down by hitting SPACE key when Cost type has focus", () => {
        costTypeTable.costCategoryInputField.first().click();
        browser.actions().sendKeys(protractor.Key.TAB).perform();
        browser.actions().sendKeys(protractor.Key.SPACE).perform();
        expect(costTypeTable.costTypeDropDownList.first().isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the drop down by hitting SPACE key when has focus", () => {
        browser.actions().sendKeys(protractor.Key.SPACE).perform();
    })

    it("Verify that the user is able to get rid of the Cost type drop down by clicking away from it", () => {
        costTypeTable.costTypeDropDown.first().click();
        expect(costTypeTable.costTypeDropDownList.first().isDisplayed()).toBeTruthy();
        systemLevelTables.costLibrariesPageHeader.click();
    })

    it("Verify the Cost type drop down menu item\'s content", () => {
        common.compareDropDownMenuItemsWithExpectedListItems(costTypeTable.costTypeDropDown.first(), costTypeTable.costTypeDropDownList.first(), costTypeTable.costTypeDropDownListItems, jsonCostTypesTable.dropDownListItems.costTypeDropDownListItems)
    })

    it("Clicking on a dropdown list item, should populate the selected value in the appropriate cost type drop down.", () => {
        costTypeTable.costTypeDropDown.first().click().then(() => {
            costTypeTable.costTypeDropDownListItemOther.click().then(() => {
                expect(costTypeTable.costTypeDropDownNameRow1.getText()).toBe(jsonCostTypesTable.expectedText.otherText);
            })
        })
    })

    it("On hovering over each suggestion box in the dropdown should change colour.", () => {
        costTypeTable.costTypeDropDown.first().click().then(() => {
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN).then(() => {
                expect(costTypeTable.costTypeDropDownListItemsColor.get(0).getCssValue("background-color")).toBe(jsonCostTypesTable.color.costTypeDropDownListItemsColor);
            })
        })
    })

    it("Ensure that the user is able to navigate through the drop down list items using keyboard arrow keys", () => {
        common.accessingDropDownListItemsUsingArrowKeys(costTypeTable.costTypeDropDown.first(), costTypeTable.costTypeDropDownListItems);
    })

    it("Verify that the user should be able to select all the cost type dropdown list items", () => {
        common.validateAccessibilityOfDropDownListItems(costTypeTable.costTypeDropDown.first(), costTypeTable.costTypeDropDownListItems);
    })

    it("Verify that the user should be able to select the cost type dropdown list items by Keyboard Enter keys", () => {
        costTypeTable.costTypeDropDown.first().sendKeys(protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER)
    })

    it("Verify that the user should be able to select the cost type dropdown list items by Keyboard Space keys", () => {
        costTypeTable.costTypeDropDown.first().sendKeys(protractor.Key.SPACE, protractor.Key.ARROW_DOWN, protractor.Key.SPACE)
    })

    it('Verify the presence and UX of Add button', () => {
        expect(costTypeTable.addButton.isPresent()).toBeTruthy();
        expect(costTypeTable.addButton.getText()).toContain(jsonCostTypesTable.addButton.text);
        expect(costTypeTable.addButton.getCssValue("background-color")).toBe(jsonCostTypesTable.addButton.backgroundColor);
    });

    it('Make sure the user is able to add a new row upon clicking the add button with default focus in cost category text field', () => {
        costTypeTable.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
        costTypeTable.ensureNewlyAddedLineItemIsInEditStatus();
        common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
        costTypeTable.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
    });

    it("Make sure that the cost category row count is incremented by 1 after creating a new cost category", () => {
        expect(MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication + 1);
    });

    it('Make sure more button in a newly added row has only Delete option before adding cost category name ', () => {
        costTypeTable.moreButton.last().click();
        costTypeTable.moreButtonDropDownList.last().getText().then((item) => {
            expect(item).not.toContain(jsonCostTypesTable.expectedText.duplicateText);
        })
    });

    it('User should be able to see placeholder texts in both cost category field and cost type dropdown in the newly added row', () => {
        expect(costTypeTable.newCostCategoryName.getAttribute("placeholder")).toBe(jsonCostTypesTable.newTableRow.costCategoryPlaceholder);
        expect(costTypeTable.costTypePlaceholder.first().getText()).toContain(jsonCostTypesTable.newTableRow.costTypePlaceholder);
    });

    it('Hitting TAB without entering the value in the mandatory field, should throw an error message', async () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderbottomred(costTypeTable.newcostCategoryFieldError);
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.blankInput);
    });

    it('User should not be able to add new cost category row without entering value in the mandatory field of an already existing newly added cost category', () => {
        costTypeTable.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
        costTypeTable.addButton.click();
        common.borderbottomred(costTypeTable.newcostCategoryFieldError);
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.blankInput);
        costTypeTable.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
    });

    it("Make sure that the cost category row count is not incremented by 1 when the user clicks on add button again without saving the existing newly added cost category row", () => {
        expect(MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication);
    });

    it('On entering a single character into cost category field, Error message for minimum length has to be displayed', () => {
        common.clearTextFieldAndInputText(costTypeTable.newCostCategoryName, jsonCompanyDivisions.companyDivisionsTextInput.singleCharacter);
        browser.actions().sendKeys(protractor.Key.TAB).perform();
        common.borderbottomred(costTypeTable.newCostCategoryNameBorderBottom);
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.minLength3Char);
    })

    it("Verify that error message thrown for minimum length is retained under cost category field until user enters third character", () => {
        costTypeTable.newCostCategoryName.sendKeys(jsonCommonData.textBoxInput.singleChar);
        browser.actions().sendKeys(protractor.Key.TAB).perform();
        common.borderbottomred(costTypeTable.newCostCategoryNameBorderBottom);
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.minLength3Char);
    })

    it("As soon as the user enters third character into the cost category field, Error message displayed for minimum length should disappear", () => {
        costTypeTable.newCostCategoryName.sendKeys(jsonCommonData.textBoxInput.singleChar);
        common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    })

    it('On entering a maximum character into cost category field, Error message for maximum length has to be displayed', () => {
        common.clearTextFieldAndInputText(costTypeTable.newCostCategoryName, jsonCommonData.textBoxInput.input31Characters);
        common.borderbottomred(costTypeTable.newCostCategoryNameBorderBottom);
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCostTypesTable.errorString.maxLengthError);
    })

    it("Verify that on clearing a 31th character, Error message displayed for max length under cost category field should disappear", () => {
        costTypeTable.newCostCategoryName.sendKeys(protractor.Key.BACK_SPACE);
        common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    })

    it("Verify that by clearing the cost category name, no error message should be displayed", () => {
        common.deleteText(costTypeTable.newCostCategoryName);
        common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    })

    it('Maximum number of characters accepted by Cost Category field is 30', () => {
        common.clearTextFieldAndInputText(costTypeTable.newCostCategoryName, jsonCommonData.textBoxInput.input30Characters);
        common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    })

    it('Cost Category field should read alphanumeric characters', () => {
        common.clearTextFieldAndInputText(costTypeTable.newCostCategoryName, jsonCommonData.textBoxInput.inputAlphanumeric);
        common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    })

    it('Verify that the tooltip is displayed for cost category name on hover', () => {
        expect(costTypeTable.newCostCategoryName.getAttribute("title")).toBe(jsonCommonData.textBoxInput.inputAlphanumeric);
    })

    it('Cost Category field should read some of the specified special characters', () => {
        common.clearTextFieldAndInputText(costTypeTable.newCostCategoryName, jsonCompanyDivisions.companyDivisionsTextInput.acceptedSplCharacters);
        common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    })

    it('Error message should be displayed when the user enters unsupported characters in Cost Category field', () => {
        common.deleteText(costTypeTable.newCostCategoryName);
        costTypeTable.unsupportedCharCostCategory(costTypeTable.newCostCategoryName, costTypeTable.newcostCategoryFieldError);
    })

    it('Verify that the lengthy cost category name gets truncated with ellipsis', () => {
        expect(costTypeTable.newCostCategoryName.getCssValue("text-overflow")).toBe(jsonCompanyDivisions.companyDivisionsTextInput.ellipSis);
    })

    it('Lengthy cost category name should not overlap with the cost type drop down', () => {
        expect(costTypeTable.newCostCategoryName.getCssValue("overflow")).toBe(jsonCommonData.getCssValue.overFlow);
    })

    it('User should be able to enter a valid cost category name', () => {
        common.clearTextFieldAndInputText(costTypeTable.newCostCategoryName, common.fnRandomChar());
        costTypeTable.newCostCategoryName.getAttribute("ng-reflect-model").then((txt) => {
            MyGlobals.ccName = txt
        })
        common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    })

    it('Upon clicking enter or hitting tab, current system date should get displayed at Date modified column', () => {
        browser.actions().sendKeys(protractor.Key.TAB).perform();
        common.retrieveCurrentSystemDate();
        common.verifyRecordedModifiedDate(costTypeTable.dateModified.last());
    })

    it("Verify that the user is able to access drop down by clicking on Cost type drop down", () => {
        costTypeTable.costTypeDropDown.last().click();
        expect(costTypeTable.costTypeDropDownList.last().isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the drop down by clicking on the Cost type once again", () => {
        costTypeTable.costTypeDropDown.last().click();
    })

    it("Verify that the user is able to access drop down by hitting ENTER key when Cost type has focus", () => {
        browser.actions().sendKeys(protractor.Key.ENTER).perform();
        expect(costTypeTable.costTypeDropDownList.last().isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the drop down by hitting ENTER key when Cost type has focus", () => {
        browser.actions().sendKeys(protractor.Key.ENTER).perform();
    })

    it("Verify that the user is able to access drop down by hitting SPACE key when Cost type has focus", () => {
        browser.actions().sendKeys(protractor.Key.SPACE).perform();
        expect(costTypeTable.costTypeDropDownList.last().isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the drop down by hitting SPACE key when Cost type has focus", () => {
        browser.actions().sendKeys(protractor.Key.SPACE).perform();
    })

    it("Verify that the user is able to get rid of the Cost type drop down by clicking away from it", () => {
        costTypeTable.costTypeDropDown.last().click();
        expect(costTypeTable.costTypeDropDownList.last().isDisplayed()).toBeTruthy();
        systemLevelTables.costLibrariesPageHeader.click();
    })

    it("Verify the newly added row\'s cost type drop down menu item\'s content", () => {
        costTypeTable.verifyNewCostCategoryRowDropdownListItems();
    })

    it("Clicking on a newly added row\s dropdown list item, should populate the selected value in the appropriate cost type drop down.", () => {
        costTypeTable.ensureEachDropdownListItemInNewlyAddedRowIsClickable();
    })

    it("On hovering over each suggestion box in the newly added row\s dropdown should change colour.", () => {
        costTypeTable.verifyThatTheColourChangesOnHoveringOverEachSuggestionBoxInTheDropdown();
    })

    it("Ensure that the user is able to navigate through the drop down list items using keyboard arrow keys", () => {
        costTypeTable.verifyDropdownListNavigationUsingKeyboardKeys();
    })

    it("Verify that the user should be able to select the cost type dropdown list items by Keyboard Enter keys", () => {
        costTypeTable.costTypeDropDown.last().sendKeys(protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER)
    })

    it("Verify that the user should be able to select the cost type dropdown list items by Keyboard Space keys", () => {
        costTypeTable.costTypeDropDown.last().sendKeys(protractor.Key.SPACE, protractor.Key.ARROW_DOWN, protractor.Key.SPACE)
    })

    it('Verify that the cost category name does not accept duplications', () => {
        costTypeTable.addButton.click().then(() => {
            common.clearTextFieldAndInputText(costTypeTable.newCostCategoryName, MyGlobals.ccName);
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
            common.borderbottomred(costTypeTable.newcostCategoryFieldError);
            common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCostTypesTable.errorString.duplicationError);
        })
    });

    it('Verify that the user is able to delete a cost category which has an error message associated with it', () => {
        costTypeTable.moreButton.last().click();
        expect(costTypeTable.moreButtonDropDownList.last().isDisplayed()).toBeTruthy();
        costTypeTable.deleteOption.last().click();
    })

    it('Verify that the deleted cost category is not displayed in the cost type table', () => {
        costTypeTable.verifyDeletedCostCategoryIsNotDispalyedInCostTypeTable();
    })

    it('Make sure that the more button has only duplicate option when the cost category row count is less than 1', () => {
        costTypeTable.MakeSureMoreButtonHasOnlyDeleteOptionWhenRowCountIsOne();
    })

    it('Verify that the user is able to navigate through the drop-down list items using Tab key and delete a cost category using Enter key', () => {
        costTypeTable.addMultipleCostCategory()
        costTypeTable.deleteCostCategoryThroughKeyboardAction(protractor.Key.TAB, protractor.Key.ENTER);
    })

    it('Verify that the user is able to navigate through the drop-down list items using Tab key and delete a cost category using Space key', () => {
        costTypeTable.addMultipleCostCategory();
        costTypeTable.deleteCostCategoryThroughKeyboardAction(protractor.Key.TAB, protractor.Key.SPACE);
    })

    it('Verify that the user is able to navigate through the drop-down list items using arrow down key and delete a cost category using Enter key', () => {
        costTypeTable.addMultipleCostCategory();
        costTypeTable.deleteCostCategoryThroughKeyboardAction(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    })

    it('Verify that the user is able to navigate through the drop-down list items using arrow down key and delete a cost category using Space key', () => {
        costTypeTable.addMultipleCostCategory();
        costTypeTable.deleteCostCategoryThroughKeyboardAction(protractor.Key.ARROW_DOWN, protractor.Key.SPACE);
    })

    it('Verify that the user is able to delete a newly added cost category row without entering value in the mandatory field', () => {
        costTypeTable.addButton.click();
        costTypeTable.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
    });

    it("Make sure that the cost category row count is decreased by 1 after deleting a newly added cost category row", () => {
        costTypeTable.moreButton.last().click();
        costTypeTable.deleteOption.last().click().then(() => {
            costTypeTable.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
            expect(MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication - 1);
        })
    })

    it('User should be able to duplicate an already existing cost category', () => {
        costTypeTable.duplicateAnAlreadyExistingCostCategory(costTypeTable.moreButton.first(), costTypeTable.moreDropDownListItems.first());
    })

    it('Verify that the details of the duplicated cost category row', () => {
        costTypeTable.verifyTheDetailsOfDuplicatedCostCategory();
    })

    it('User should be able to duplicate the already duplicated cost category', () => {
        costTypeTable.duplicateAnAlreadyExistingCostCategory(costTypeTable.moreButton.get(1), costTypeTable.moreDropDownListItems.get(2));
    })

    it('Verify that the details of the duplicated cost category row', () => {
        costTypeTable.verifyTheDetailsOfDuplicatedCostCategory();
    })
})