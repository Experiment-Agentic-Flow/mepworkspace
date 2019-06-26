import { protractor, browser } from 'protractor'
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
const browserWaitHelper = new BrowserWaitHelper();
const navigationHelper = new NavigationHelper();
const libraries = new Libraries();
const systemLevelTables = new SystemLevelTables();
const costTypeTable = new CostTypeTable();


const jsonCommonData = require('../testData/commonData.json');
const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');
const jsonCostTypesTable = require('../testData/costTypesTableData.json');
const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json');

const costCategoryName = common.fnRandomChar();
const newCostCategoryName = common.fnRandomChar();

describe("Verify Cost Types page and table ", () => {

    beforeEach(() => {
        common.Init();
    });

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        // browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        // expect(dashboardPage.dashboardHeader.isDisplayed).toBeTruthy();
    })

    it("User should be able to navigate to cost libraries landing page from dashboard page", () => {
        navigationHelper.navigateToCostLibrariesPage();
      // common.clickOnElement(leftNavigationPanel.librariesLink);
    })

    it('User should be able to expand the cost type row by clicking on the respective expand/collapse icon', () => {
        browser.sleep(3000);
        common.mouseMove(systemLevelTables.expandCollapseIcon.first());
        systemLevelTables.expandCollapseIcon.first().click();
    })

    it('Click on cost type table to navigate to its respective page', () => {
        systemLevelTables.tableRow1Submenu.click();
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
        expect(costTypeTable.costTypesBreadCrumb.getText()).toBe(jsonCostTypesTable.costTypeTable.crumbTitle);
    });

    it('Verify the UX of cost type bread crumb', () => {
        common.retrieveColor(costTypeTable.costTypesBreadCrumb, "color", jsonCostTypesTable.colorCodeRgb.costTypeBreadCrumbColor, jsonCostTypesTable.colorCodeRgba.costTypeBreadCrumbColor);
        expect(costTypeTable.costTypeTextTitle.getText()).toBe(jsonCostTypesTable.costTypeTable.crumbTitle);
    })

    it('Verify the presence of cost type table column headers', () => {
        expect(costTypeTable.columnHeaders.get(0).getText()).toBe(jsonCostTypesTable.expectedText.costCategoryColumn);
        expect(costTypeTable.columnHeaders.get(1).getText()).toBe(jsonCostTypesTable.expectedText.costTypeColumn);
        expect(costTypeTable.columnHeaders.get(2).getText()).toBe(jsonCostTypesTable.expectedText.dateModifiedColumn);
    })

    it('Verify that each cost category row has more icon', () => {
        costTypeTable.moreButton.each((item) => {
            common.mouseMove(item);
            expect(item.isDisplayed()).toBeTruthy();
        })
    })

    it("Verify that the user is able to access more drop down by clicking on More Icon", () => {
        costTypeTable.moreButton.first().click();
        expect(costTypeTable.moreDropDownList.first().isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the more drop down by clicking on the More Icon once again", () => {
        costTypeTable.moreButton.first().click();
    })

    it("Verify that the user is able to access more drop down by hitting ENTER key when More Icon has focus", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.ENTER);
        expect(costTypeTable.moreDropDownList.first().isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the more drop down by hitting ENTER key when More Icon has focus", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.ENTER);
    })

    it("Verify that the user is able to access more drop down by hitting SPACE key when More Icon has focus", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.SPACE);
        expect(costTypeTable.moreDropDownList.first().isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the more drop down by hitting SPACE key when More Icon has focus", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.SPACE);
    })

    it("Verify that the user is able to access more drop down by hitting Arrow Down key when More Icon has focus", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.ARROW_DOWN);
        expect(costTypeTable.moreDropDownList.first().isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to get rid of the More drop down by clicking away from it", () => {
        costTypeTable.pageHeader.click();
    })

    it("Verify the more drop down menu items content", () => {
        common.compareDropDownMenuItemsWithExpectedListItems(costTypeTable.moreButton.first(), costTypeTable.moreDropDownList.first(), costTypeTable.moreDropDownListItemsRow1, jsonCostTypesTable.dropDownListItems.moreButtonDropDownListItems)
    })

    it("Verify that the user is able to select more drop down option through keyboard action", () => {
        costTypeTable.ensureAbsenceOfCostCategoryThatIsDeletedThroughKeybboardAction(protractor.Key.TAB, protractor.Key.ENTER);
    })

    it("Verify that the user is able to navigate through the drop-down list items using arrow down key and select an option from the drop down", () => {
        costTypeTable.moreButton.first().sendKeys(protractor.Key.ENTER, protractor.Key.DOWN, protractor.Key.ENTER)
    })

    it('Verify that on-hovering over COST TYPES breadcrumb, it should change to display its linked status', () => {
        common.mouseMove(costTypeTable.costTypesBreadCrumb);
        expect(costTypeTable.costTypesBreadCrumb.getAttribute("href")).toContain(jsonCostTypesTable.HTMLAttributeValues.ngReflectRouterLink);
    })

    it('On clicking "COST TYPES" breadcrumb, it should take the user to libraries landing page with cost type row under system level table section in expanded state', () => {
        common.clickOnElement(costTypeTable.costTypesBreadCrumb);
        expect(libraries.costLibrarySectionHeader.getText()).toBe(jsonCostLibrarySectionData.headers.CLSectionHeader);
        common.mouseMove(systemLevelTables.tableRow8);
        expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.expand);
    })

    it('Click on cost type table to navigate to its respective page', () => {
        systemLevelTables.tableRow1Submenu.click();
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
        expect(costTypeTable.costTypesBreadCrumb.getText()).toBe(jsonCostTypesTable.costTypeTable.crumbTitle);
    });

    it('Verify that clicking on cost category input field changes to display its edit status', () => {
       // browser.sleep(2000);
        costTypeTable.costCategoryInputField.first().click();
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('User should not be allowed to tab out of the cost category field when its value is empty', () => {
        common.clearTextUsingBackspace(20)
        costTypeTable.costCategoryInputField.first().sendKeys(protractor.Key.TAB);
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.blankInput);
        common.borderbottomred(costTypeTable.costCategoryField);
    })

    it('On entering a single character into cost category field, Error message for minimum length has to be displayed', () => {
        browser.driver.switchTo().activeElement().sendKeys(jsonCommonData.textBoxInput.singleChar);
        costTypeTable.costCategoryInputField.first().sendKeys(protractor.Key.TAB)
        common.borderbottomred(costTypeTable.costCategoryField);
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.minLength3Char);
    })

    it("Verify that error message thrown for minimum length is retained under cost category field until user enters third character", () => {
        browser.driver.switchTo().activeElement().sendKeys(jsonCommonData.textBoxInput.singleChar);
        costTypeTable.costCategoryInputField.first().sendKeys(protractor.Key.TAB);
        common.borderbottomred(costTypeTable.costCategoryField);
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.minLength3Char);
    })

    it("As soon as the user enters the third character into the cost category field, Error message displayed for minimum length should disappear", () => {
        costTypeTable.costCategoryInputField.first().sendKeys(jsonCommonData.textBoxInput.singleChar).then(() => {
            common.borderbottomblue(costTypeTable.costCategoryField);
        })
    })

    it('On entering a maximum character into cost category field, Error message for maximum length has to be displayed', () => {
        common.clearTextFieldAndInputText(costTypeTable.costCategoryInputField.first(), jsonCommonData.textBoxInput.input31Characters);
       // browserWaitHelper.waitForElement(costTypeTable.costCategoryError);
        common.borderbottomred(costTypeTable.costCategoryField);
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCostTypesTable.errorString.maxLengthError);
    })

    it("Verify that on clearing a 31th character, Error message displayed for max length under cost category field should disappear", () => {
        costTypeTable.costCategoryInputField.first().sendKeys(protractor.Key.BACK_SPACE);
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it("Verify that by clearing the cost category name, no error message should be displayed", () => {
        common.clearTextUsingBackspace(30);
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('Cost Category field should read alphanumeric characters', () => {
        browser.driver.switchTo().activeElement().sendKeys(jsonCommonData.textBoxInput.inputAlphanumeric);
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('Verify that the tooltip is displayed for cost category name on hover', () => {
        expect(costTypeTable.costCategoryInputField.first().getAttribute("title")).toBe(jsonCommonData.textBoxInput.inputAlphanumeric);
    })

    it('Cost Category field should read some of the specified special characters', () => {
        common.clearTextFieldAndInputText(costTypeTable.costCategoryInputField.first(), jsonCommonData.textBoxInput.acceptedSplCharacters);
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('Error message should be displayed when the user enters unsupported characters in Cost Category field', () => {
       // common.clearTextUsingBackspace(12);
        costTypeTable.unsupportedCharCostCategory(costTypeTable.costCategoryInputField.first(), costTypeTable.costCategoryError, costTypeTable.costCategoryField);
    })

    it('Verify that the lengthy cost category name gets truncated with ellipsis', () => {
        expect(costTypeTable.costCategoryInputField.first().getCssValue("text-overflow")).toBe(jsonCommonData.getCssValue.textOverflow);
    })

    it('Lengthy cost category name should not overlap with the cost type drop down', () => {
        expect(costTypeTable.costCategoryInputField.first().getCssValue("overflow")).toBe(jsonCommonData.getCssValue.overFlow);
    })

    it('User should be able to enter a valid cost category name', () => {
        costTypeTable.costCategoryInputField.first().clear();
        common.clearTextUsingBackspace(4);
        browser.driver.switchTo().activeElement().sendKeys(costCategoryName);
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it("Verify that clicking on a cost type combo-box should open the drop down list if it is closed and close the drop down list if it is open", () => {
        common.clickOnComboBoxToOpenOrCloseDropDownList(costTypeTable.costTypeDropDown.first(), costTypeTable.costTypeDropDownList.first())
    })

    it("Verify that pressing the enter key when a cost type combo-box has focus should open the drop down list if it is closed and close the dropdown if it is open", () => {
        common.validateKeyboardAccessibilityOfComboBox(costTypeTable.costCategoryInputField.first(), protractor.Key.ENTER, costTypeTable.costTypeDropDownList.first());
    })

    it("Verify that pressing the space-bar key when a cost type combo-box has focus should open the drop down list if it is closed and close the dropdown if it is open", () => {
        common.validateKeyboardAccessibilityOfComboBox(costTypeTable.costCategoryInputField.first(), protractor.Key.SPACE, costTypeTable.costTypeDropDownList.first());
    })

    it("Verify that the user is able to get rid of the Cost type drop down by clicking away from it", () => {
        common.clickAwayFromDropDownListtoCloseDropDownlist(costTypeTable.costTypeDropDown.first(), costTypeTable.costTypeDropDownList.first(), costTypeTable.pageHeader);
    })

    it("Verify the Cost type drop down menu item\'s content", () => {
        common.compareDropDownMenuItemsWithExpectedListItems(costTypeTable.costTypeDropDown.first(), costTypeTable.costTypeDropDownList.first(), costTypeTable.costTypeDropDownListItems, jsonCostTypesTable.dropDownListItems.costTypeDropDownListItems)
    })

    it("Cost type drop down list item should change to display its on-hover status upon hovering over it", () => {
        costTypeTable.costTypeDropDown.first().click().then(() => {
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN).then(() => {
                common.retrieveColor(costTypeTable.costTypeDropDownListItems.first(), "background-color", jsonCostTypesTable.colorCodeRgb.listItemColorOnHover, jsonCostTypesTable.colorCodeRgba.listItemColorOnHover)
            })
        })
        costTypeTable.costTypeDropDown.first().click()
    })

    it("Ensure that the user is able to navigate through the drop down list items using keyboard arrow keys", () => {
        common.accessingDropDownListItemsUsingArrowKeys(costTypeTable.costTypeDropDown.first(), costTypeTable.costTypeDropDownListItems);
        costTypeTable.costTypeDropDown.first().click();
    })

    it("Verify that the user should be able to select all the cost type dropdown list items", () => {
        common.validateAccessibilityOfDropDownListItems(costTypeTable.costTypeDropDown.first(), costTypeTable.costTypeDropDownListItems);
    })

    it("Verify that the user should be able to select the cost type dropdown list items by Keyboard Enter keys", () => {
        costTypeTable.costTypeDropDown.first().sendKeys(protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
        expect(costTypeTable.costTypeDropDown.first().getText()).toBe(jsonCostTypesTable.expectedText.laborText);
    })

    it("Verify that the user should be able to select the cost type dropdown list items by Keyboard Space keys", () => {
        costTypeTable.costTypeDropDown.first().sendKeys(protractor.Key.SPACE, protractor.Key.ARROW_DOWN, protractor.Key.ARROW_DOWN, protractor.Key.SPACE);
        expect(costTypeTable.costTypeDropDown.first().getText()).toBe(jsonCostTypesTable.expectedText.equipmentText);
    })

    it('Verify the presence and UX of Add button', () => {
        expect(costTypeTable.addButton.getText()).toContain(jsonCommonData.buttonText.add);
        common.retrieveColor(costTypeTable.addButton, "background-color", jsonCostTypesTable.colorCodeRgb.addButtonBgColor, jsonCostTypesTable.colorCodeRgba.addButtonBgColor);
    });

    it('Make sure that the user is able to add a new row upon clicking the add button with default focus in cost category text field', () => {
        costTypeTable.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
        costTypeTable.addButton.click();
        costTypeTable.ensureNewlyAddedLineItemIsInEditStatus();
        costTypeTable.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
    });

    it("Make sure that the cost category row count is incremented by 1 after creating a new cost category", () => {
        expect(MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication + 1);
    });

    it('Make sure more button in a newly added row has only Delete option before adding cost category name ', () => {
        costTypeTable.moreButton.last().click();
        costTypeTable.moreDropDownList.last().getText().then((item) => {
            expect(item).not.toContain(jsonCostTypesTable.expectedText.duplicateText);
            expect(item).toContain(jsonCostTypesTable.expectedText.deleteText);
        })
    });

    it('User should be able to see placeholder texts in both cost category field and cost type dropdown in the newly added row', () => {
        expect(costTypeTable.newCostCategoryName.getAttribute("placeholder")).toBe(jsonCostTypesTable.newTableRow.costCategoryPlaceholder);
        // expect(costTypeTable.costTypePlaceholder.first().getText()).toContain(jsonCostTypesTable.newTableRow.costTypePlaceholder);
    });

    it('Hitting TAB without entering the value in the mandatory field, should throw an error message', () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderbottomred(costTypeTable.newCostCategoryNameBorderBottom);
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.blankInput);
    });

    it('User should not be able to add new cost category row without entering value in the mandatory field of an existing newly added cost category', () => {
        costTypeTable.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
        costTypeTable.addButton.click();
        common.borderbottomred(costTypeTable.newCostCategoryNameBorderBottom);
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.blankInput);
        costTypeTable.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
    });

    it("Make sure that the cost category row count is not incremented by 1 when the user clicks on add button again without saving the existing newly added cost category row", () => {
        expect(MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication);
    });

    it('On entering a single character into newly added cost category name field, Error message for minimum length has to be displayed', () => {
        browser.driver.switchTo().activeElement().sendKeys(jsonCommonData.textBoxInput.singleChar);
        costTypeTable.newCostCategoryName.sendKeys(protractor.Key.TAB)
        common.borderbottomred(costTypeTable.newCostCategoryNameBorderBottom);
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.minLength3Char);
    })

    it("Verify that the error message thrown for minimum length is retained under newly added cost category name field until user enters third character", () => {
        browser.driver.switchTo().activeElement().sendKeys(jsonCommonData.textBoxInput.singleChar);
        costTypeTable.newCostCategoryName.sendKeys(protractor.Key.TAB);
        common.borderbottomred(costTypeTable.newCostCategoryNameBorderBottom);
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.minLength3Char);
    })

    it("As soon as the user enters the third character into the newly added cost category name field, Error message displayed for minimum length should disappear", () => {
        browser.driver.switchTo().activeElement().sendKeys(jsonCommonData.textBoxInput.singleChar).then(() => {
            common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
        })
    })

    it('On entering a maximum character into the newly added cost category name field, Error message for maximum length has to be displayed', () => {
        common.clearTextUsingBackspace(3);
        browser.driver.switchTo().activeElement().sendKeys(jsonCommonData.textBoxInput.input31Characters)
        common.borderbottomred(costTypeTable.newCostCategoryNameBorderBottom);
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCostTypesTable.errorString.maxLengthError);
    })

    it("Verify that on clearing a 31th character, Error message displayed for max length under newly added cost category name field should disappear", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
        common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    })

    it("Verify that by clearing the cost category name of the newly added row, no error message should be displayed", () => {
        common.clearTextUsingBackspace(30);
        common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    })

    it('Newly added cost category name field should read alphanumeric characters', () => {
        browser.driver.switchTo().activeElement().sendKeys(jsonCommonData.textBoxInput.inputAlphanumeric);
        common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    })

    it('Verify that the tooltip is displayed on the newly added cost category name field on hover', () => {
        expect(costTypeTable.newCostCategoryName.getAttribute("title")).toBe(jsonCommonData.textBoxInput.inputAlphanumeric);
    })

    it('Newly added cost category name field should read some of the specified special characters', () => {
        common.clearTextUsingBackspace(30);
        browser.driver.switchTo().activeElement().sendKeys(jsonCommonData.textBoxInput.acceptedSplCharacters);
        common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    })

    it('Error message should be displayed when the user enters unsupported characters in newly added cost category name field', () => {
        common.clearTextUsingBackspace(12);
        costTypeTable.unsupportedCharCostCategory(costTypeTable.newCostCategoryName, costTypeTable.newcostCategoryFieldError, costTypeTable.newCostCategoryNameBorderBottom);
    })

    it('Verify that the lengthy cost category name gets truncated with ellipsis', () => {
        expect(costTypeTable.newCostCategoryName.getCssValue("text-overflow")).toBe(jsonCommonData.getCssValue.textOverflow);
    })

    it('Lengthy cost category name should not overlap with the cost type drop down', () => {
        expect(costTypeTable.newCostCategoryName.getCssValue("overflow")).toBe(jsonCommonData.getCssValue.overFlow);
    })

    it('User should be able to enter a valid cost category name', () => {
       // common.clearTextUsingBackspace(3);
       costTypeTable.costCategoryInputField.last().clear();
        browser.driver.switchTo().activeElement().sendKeys(newCostCategoryName);
        costTypeTable.newCostCategoryName.getAttribute("ng-reflect-model").then((retrievedCostCategoryName) => {
            MyGlobals.costCategoryName = retrievedCostCategoryName
        })
        common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    })

    it('Upon clicking enter or hitting tab, current system date should get displayed at Date modified column', () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.retrieveCurrentSystemDate();
        common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
        common.retrieveCurrentSysDateAndAddAMinuteToIt();
        common.verifyRecordedModifiedDate(costTypeTable.dateModified.last());
    })

    it("Verify that clicking on a cost type combo-box should open the drop down list if it is closed and close the drop down list if it is open", () => {
        common.clickOnComboBoxToOpenOrCloseDropDownList(costTypeTable.costTypeDropDown.last(), costTypeTable.costTypeDropDownList.last());
    })

    it("Verify that pressing the enter key when a cost type combo-box has focus should open the drop down list if it is closed and close the dropdown if it is open", () => {
        common.validateKeyboardAccessibilityOfComboBox(costTypeTable.costCategoryInputField.last(), protractor.Key.ENTER, costTypeTable.costTypeDropDownList.last());
    })

    it("Verify that pressing the space-bar key when a cost type combo-box has focus should open the drop down list if it is closed and close the dropdown if it is open", () => {
        common.validateKeyboardAccessibilityOfComboBox(costTypeTable.costCategoryInputField.last(), protractor.Key.SPACE, costTypeTable.costTypeDropDownList.last());
    })

    it("Verify that the user is able to get rid of the Cost type drop down by clicking away from it", () => {
        common.clickAwayFromDropDownListtoCloseDropDownlist(costTypeTable.costTypeDropDown.last(), costTypeTable.costTypeDropDownList.last(), costTypeTable.pageHeader);
    })

    it("Verify the newly added rows cost type drop down menu item\'s content", () => {
        costTypeTable.verifyNewCostCategoryRowDropdownListItems();
    })

    it("Clicking on a newly added rows dropdown list item, should populate the selected value in the appropriate cost type drop down.", () => {
        costTypeTable.ensureEachDropdownListItemInNewlyAddedRowIsClickable();
    })

    it("Newly added rows cost type drop down list item should change to display its on-hover status upon hovering over it", () => {
        costTypeTable.makeSureCostTypeSuggestionChangesToDisplayItsOnHoverState();
    })

    it("Ensure that the user is able to navigate through the drop down list items using keyboard arrow keys", () => {
        costTypeTable.ensureAccessibiltyOfNewRowCostTypeListItemsThroughArrowKeys();
    })

    it("Verify that the user should be able to select the cost type dropdown list items by Keyboard Enter keys", () => {
        costTypeTable.costTypeDropDown.last().sendKeys(protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
        // expect(costTypeTable.costTypeDropDown.last().getText()).toBe(jsonCostTypesTable.expectedText.laborText);
    })

    it("Verify that the user should be able to select the cost type dropdown list items by Keyboard Space keys", () => {
        costTypeTable.costTypeDropDown.last().sendKeys(protractor.Key.SPACE, protractor.Key.ARROW_DOWN, protractor.Key.ARROW_DOWN, protractor.Key.SPACE);
        // expect(costTypeTable.costTypeDropDown.last().getText()).toBe(jsonCostTypesTable.expectedText.equipmentText);
    })

    it('Verify that the cost category name does not accept duplications', () => {
        costTypeTable.addButton.click().then(() => {
            browser.driver.switchTo().activeElement().sendKeys(MyGlobals.costCategoryName);
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
            common.borderbottomred(costTypeTable.newCostCategoryNameBorderBottom);
            common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCostTypesTable.errorString.duplicationError);
        })
    });

    it('Verify that the user is able to delete a cost category row which has an error message associated with it', () => {
        costTypeTable.moreButton.last().click();
        expect(costTypeTable.moreDropDownList.last().isDisplayed()).toBeTruthy();
        costTypeTable.deleteOption.last().click();
    })

    it('More button should have only duplicate option when the cost category row count is less than 1', () => {
        costTypeTable.MakeSureMoreButtonHasOnlyDeleteOptionWhenRowCountIsOne();
    })

    it('Verify that the user is able to navigate through the more menu option using Tab key and delete a cost category using Enter key', () => {
        costTypeTable.addMultipleCostCategory();
        costTypeTable.ensureAbsenceOfCostCategoryThatIsDeletedThroughKeybboardAction(protractor.Key.TAB, protractor.Key.ENTER);
    })

    it('Verify that the user is able to navigate through the the more menu option using Tab key and delete a cost category using Space key', () => {
        costTypeTable.ensureAbsenceOfCostCategoryThatIsDeletedThroughKeybboardAction(protractor.Key.TAB, protractor.Key.SPACE);
    })

    it('Verify that the user is able to navigate through the the more menu option using arrow down key and delete a cost category using Enter key', () => {
        costTypeTable.ensureAbsenceOfCostCategoryThatIsDeletedThroughKeybboardAction(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    })

    it('Verify that the user is able to navigate through the the more menu option using arrow down key and delete a cost category using Space key', () => {
        costTypeTable.ensureAbsenceOfCostCategoryThatIsDeletedThroughKeybboardAction(protractor.Key.ARROW_DOWN, protractor.Key.SPACE);
    })

    it('Verify that the user is able to delete a newly added cost category row without entering value in the mandatory field', () => {
        costTypeTable.addButton.click().then(() => {
            browser.sleep(3000);
            costTypeTable.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication()
        }).then(() => {
            costTypeTable.moreButton.last().click();
            costTypeTable.deleteOption.last().click();
        })
    });

    it("Make sure that the cost category row count is decreased by 1 after deleting a newly added cost category row", () => {
        costTypeTable.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication().then(() => {
            expect(MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication - 1);
        })
    })

    it('User should be able to duplicate an already existing cost category', () => {
        costTypeTable.duplicateAnAlreadyExistingCostCategory(costTypeTable.moreButton.last(), costTypeTable.duplicateOption.last());
    })

    it('Verify that the details of the duplicated cost category row', () => {
        costTypeTable.verifyTheDetailsOfDuplicatedCostCategory();
    })

    it('User should be able to duplicate the already duplicated cost category', () => {
        costTypeTable.duplicateAnAlreadyExistingCostCategory(costTypeTable.moreButton.last(), costTypeTable.duplicateOption.last());
    })

    it('Verify that the details of the duplicated cost category row', () => {
        costTypeTable.verifyTheDetailsOfDuplicatedCostCategory();
    })

    it('Verify the UX of Setting (Gear Icon) Cost Type Table', () => {
        expect(costTypeTable.settingsIcon.isDisplayed()).toBeTruthy();
    })

    it('Verify that on clicking gear icon side panel is displayed', () => {
        costTypeTable.settingsIcon.click();
        expect(costTypeTable.settingsPanel.isDisplayed()).toBeTruthy();
    })

    it('Verify that clicking on the X icon closes the side panel', () => {
        expect(costTypeTable.closeButton.isDisplayed()).toBeTruthy();
        costTypeTable.closeButton.click();
        expect(costTypeTable.settingsPanel.isPresent()).toBeFalsy();
    })

    it('Verify that on clicking gear icon side panel is displayed', () => {
        costTypeTable.settingsIcon.click();
        expect(costTypeTable.settingsPanel.isDisplayed()).toBeTruthy();
    })

    it('Make sure that pressing TAB key on the X icon closes the panel', () => {
        costTypeTable.closeButton.sendKeys(protractor.Key.TAB);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        expect(costTypeTable.settingsPanel.isPresent()).toBeFalsy();
    })

    it('Verify the labels of settings panel', () => {
        costTypeTable.settingsIcon.click();
        expect(costTypeTable.labelDateModified.getText()).toBe(jsonCostTypesTable.settingsPanelLabels.dateModified);
        expect(costTypeTable.labelLastModifiedBy.getText()).toBe(jsonCostTypesTable.settingsPanelLabels.lastModifiedBy);
        expect(costTypeTable.labelCreatedOn.getText()).toBe(jsonCostTypesTable.settingsPanelLabels.createdOn);
    })

    it('Verify that on clicking pencil table name changes to display its edit status', () => {
        expect(costTypeTable.pencilIcon.isDisplayed()).toBeTruthy()
        costTypeTable.pencilIcon.click();
        common.borderbottomblue(costTypeTable.tableNameBarSettingsPanel);
    })

    it('User should not be able to tab out of the cost type table name field when it is empty', () => {
        costTypeTable.tableNameInputTextBox.clear();
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.retrieveErrorString(costTypeTable.tableNameErrorSettingsPanel, jsonCommonData.errorString.blankInput);
        common.borderbottomred(costTypeTable.tableNameBarSettingsPanel);
    })

    it('On entering a single character into cost type table name field, Error message for minimum length has to be displayed', () => {
        common.clearTextFieldAndInputText(costTypeTable.tableNameInputTextBox, jsonCommonData.textBoxInput.singleChar);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderbottomred(costTypeTable.tableNameBarSettingsPanel);
        common.retrieveErrorString(costTypeTable.tableNameErrorSettingsPanel, jsonCommonData.errorString.minLength3Char);
    })

    it("Verify that error message thrown for minimum length is retained under cost type table name field until user enters third character", () => {
        costTypeTable.tableNameInputTextBox.sendKeys(jsonCommonData.textBoxInput.singleChar);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderbottomred(costTypeTable.tableNameBarSettingsPanel);
        common.retrieveErrorString(costTypeTable.tableNameErrorSettingsPanel, jsonCommonData.errorString.minLength3Char);
    })

    it("As soon as the user enters third character into the cost type table name field, Error message displayed for minimum length should disappear", () => {
        costTypeTable.tableNameInputTextBox.sendKeys(jsonCommonData.textBoxInput.singleChar);
        common.borderbottomblue(costTypeTable.tableNameBarSettingsPanel);
    })

    it('On entering a maximum character into cost type table name field, Error message for maximum length has to be displayed', () => {
        common.clearTextFieldAndInputText(costTypeTable.tableNameInputTextBox, jsonCommonData.textBoxInput.input101Characters);
        common.borderbottomred(costTypeTable.tableNameBarSettingsPanel);
        common.retrieveErrorString(costTypeTable.tableNameErrorSettingsPanel, jsonCommonData.errorString.maxLength100char);
    })

    it("Verify that on clearing a 101th character, Error message displayed for max length under cost type table input field should disappear", () => {
        costTypeTable.tableNameInputTextBox.sendKeys(protractor.Key.BACK_SPACE);
        common.borderbottomblue(costTypeTable.tableNameBarSettingsPanel);
    })

    it("Verify that by clearing the cost type table name field, no error message should be displayed", () => {
        common.deleteText(costTypeTable.tableNameInputTextBox);
        common.borderbottomblue(costTypeTable.tableNameBarSettingsPanel);
    })

    it('Maximum number of characters accepted by cost type table name field is 100', () => {
        common.clearTextFieldAndInputText(costTypeTable.tableNameInputTextBox, jsonCommonData.textBoxInput.input100Characters);
        common.borderbottomblue(costTypeTable.tableNameBarSettingsPanel);
    })

    it('Cost type table name field should read alphanumeric and special characters as well', () => {
        common.clearTextFieldAndInputText(costTypeTable.tableNameInputTextBox, jsonCommonData.textBoxInput.alphaNumericSpecialChar);
        common.borderbottomblue(costTypeTable.tableNameBarSettingsPanel);
    })

    it('Verify that the tooltip is displayed for cost type table name on hover', () => {
        expect(costTypeTable.tableNameInputTextBox.getAttribute("title")).toBe(jsonCommonData.textBoxInput.alphaNumericSpecialChar);
    })

    it('Verify that the lengthy cost type table name gets truncated with ellipsis', () => {
        expect(costTypeTable.tableNameInputTextBox.getCssValue("text-overflow")).toBe(jsonCommonData.getCssValue.textOverflow);
    })

    it('Lengthy cost type table name should not overlap with the pencil icon', () => {
        expect(costTypeTable.tableNameInputTextBox.getCssValue("overflow")).toBe(jsonCommonData.getCssValue.overFlow);
    })

    it('Edit the cost type table name and enter tab key', () => {
        common.clearTextFieldAndInputText(costTypeTable.tableNameInputTextBox, jsonCommonData.textBoxInput.inputAlphanumeric);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    })

    it('Make sure that the edited cost type table name gets reflected in bread crumb', () => {
        expect(costTypeTable.costTypeTableHeader.getText()).toBe(jsonCommonData.textBoxInput.inputAlphanumeric);
    })

    it('Verify that on clicking "COST TYPES" breadcrumb it should take the user to libraries landing page and the Cost types under system level table should be in expanded state', () => {
        common.clickOnElement(costTypeTable.costTypesBreadCrumb);
        expect(systemLevelTables.systemLevelTableHeader.getText()).toBe(jsonSystemLevelTable.systemLevelTableComponents.SLTSectionHeader);
        common.mouseMove(systemLevelTables.tableRow1Submenu);
    })

    it('Make sure that the edited cost type table name gets reflected in cost types sub menu', () => {
        expect(systemLevelTables.tableRow1Submenu.getText()).toBe(jsonCommonData.textBoxInput.inputAlphanumeric);
        common.mouseMove(systemLevelTables.tableRow1Submenu);
        systemLevelTables.tableRow1Submenu.click();
    })

    it('Make sure that the edited cost type table name gets reflected in bread crumb', () => {
        expect(costTypeTable.costTypeTableHeader.getText()).toBe(jsonCommonData.textBoxInput.inputAlphanumeric);
    })

    it('Verify that adding a cost category to the cost type table, Last modified is updated', () => {
        costTypeTable.addACostCategory();
        costTypeTable.settingsIcon.click();
        common.retrieveCurrentSystemDate();
        common.retrieveCurrentSysDateAndAddAMinuteToIt();
        common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
        common.verifyRecordedModifiedDate(costTypeTable.dateModifiedSettingsPanel);
    })

    it('Verify that the value of last modified by has "Trimble Inc"', () => {
        expect(costTypeTable.lastModifiedSettingsPanel.getText()).toBe(jsonCostTypesTable.expectedText.trimbleINC);
    })

    it('Verify that editing a cost category, Last modified is updated', () => {
        costTypeTable.costCategoryInputField.first().sendKeys(jsonCommonData.textBoxInput.singleChar);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        costTypeTable.settingsIcon.click();
        common.retrieveCurrentSystemDate();
        common.retrieveCurrentSysDateAndAddAMinuteToIt();
        common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
        common.verifyRecordedModifiedDate(costTypeTable.dateModifiedSettingsPanel);
    })

    it('Verify that editing a cost type drop down, Last modified is updated', () => {
        costTypeTable.costTypeDropDown.first().click();
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
        costTypeTable.settingsIcon.click();
        common.retrieveCurrentSystemDate();
        common.retrieveCurrentSysDateAndAddAMinuteToIt();
        common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
        common.verifyRecordedModifiedDate(costTypeTable.dateModifiedSettingsPanel);
    })

    it('Verify that editing a cost type table name, Date modified is updated', () => {
        costTypeTable.pencilIcon.click();
        common.clearTextFieldAndInputText(costTypeTable.tableNameInputTextBox, jsonCommonData.textBoxInput.subStringsWithSpaceInBetween);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.retrieveCurrentSystemDate();
        common.retrieveCurrentSysDateAndAddAMinuteToIt();
        common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
        common.verifyRecordedModifiedDate(costTypeTable.dateModifiedSettingsPanel);
    })

})
