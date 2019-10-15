import { protractor, browser } from 'protractor'
import { LoginPage } from '../pageObjects/loginPage'
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { Libraries } from "../pageObjects/librariesPage";
import { SystemLevelTables } from '../pageObjects/systemLevelTable';
import { CostTypeTable } from '../pageObjects/costTypesTablePage';
import { Common } from "../utils/common.util";
import { MyGlobals } from '../../globals';
import { CostLibraryCreationWizard } from "../pageObjects/costLibraryCreationWizard";
import { ItemsAssemblies } from "../pageObjects/itemsAssembliesPage";

const loginPage = new LoginPage();
const params = browser.params;
const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();
const navigationHelper = new NavigationHelper();
const libraries = new Libraries();
const systemLevelTables = new SystemLevelTables();
const costTypeTable = new CostTypeTable();
const costLibraryCreationWizard = new CostLibraryCreationWizard();
const itemsAssemblies = new ItemsAssemblies();


const jsonCommonData = require('../testData/commonData.json');
const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');
const jsonCostTypesTable = require('../testData/costTypesTableData.json');
const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json');

const newItemCode1 = common.fnRandomChar();
const newItemCode2 = common.fnRandomChar();
const newItemCode3 = common.fnRandomChar();
const costCategoryName = common.fnRandomChar();
const newCostCategoryName = common.fnRandomChar();

describe("Verify Cost Types page and table ", () => {

    beforeEach(() => {
        common.Init();
    });

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browser.driver.navigate().refresh();
    })

    it("User should be able to navigate to cost libraries landing page from dashboard page", () => {
        navigationHelper.navigateToCostLibrariesPage();
    })

    it('User should be able to expand the cost type row by clicking on the respective expand/collapse icon', () => {
        browser.sleep(3000);
        common.mouseMove(systemLevelTables.expandCollapseIcon.first());
        systemLevelTables.expandCollapseIcon.first().click();
    })

    it('Click on cost type table to navigate to its respective page', () => {
        systemLevelTables.costTypeTableSubmenu.click();
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
        expect(costTypeTable.costTypesBreadCrumb.getText()).toBe(jsonCostTypesTable.costTypeTable.crumbTitle);
    });

    it('Verify the UX of cost type bread crumb', () => {
        common.retrieveColor(costTypeTable.costTypesBreadCrumb, "color", jsonCostTypesTable.colorCodeRgb.costTypeBreadCrumbColor, jsonCostTypesTable.colorCodeRgba.costTypeBreadCrumbColor);
        expect(costTypeTable.costTypeTextTitle.getText()).toBe(jsonCostTypesTable.costTypeTable.crumbTitle);
    })

    it('Verify the presence of cost type table column headers', () => {
        costTypeTable.retrieveString(costTypeTable.columnHeaders.get(0), jsonCostTypesTable.expectedText.costCategoryColumn);
        costTypeTable.retrieveString(costTypeTable.columnHeaders.get(1), jsonCostTypesTable.expectedText.costTypeColumn);
        costTypeTable.retrieveString(costTypeTable.columnHeaders.get(2), jsonCostTypesTable.expectedText.dateModifiedColumn);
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

    it('On clicking "COST TYPES" breadcrumb, it should take the user to libraries landing page with cost type row under system level table section in expanded state', () => {
        common.clickOnElement(costTypeTable.costTypesBreadCrumb);
        expect(libraries.costLibrarySectionHeader.getText()).toBe(jsonCostLibrarySectionData.headers.CLSectionHeader);
        common.mouseMove(systemLevelTables.costTypeTableSubmenu);
        expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
    })

    it('Click on cost type table to navigate to its respective page', () => {
        systemLevelTables.costTypeTableSubmenu.click();
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
        expect(costTypeTable.costTypesBreadCrumb.getText()).toBe(jsonCostTypesTable.costTypeTable.crumbTitle);
    });

    it('Verify that clicking on cost category input field changes to display its edit status', () => {
        browserWaitHelper.waitForElement(costTypeTable.costCategoryInputField.first());
        costTypeTable.costCategoryInputField.first().click();
        common.borderBottomBlue(costTypeTable.costCategoryField.get(1));
    })

    it('Verify that the respective cost category row is updated with the current time & date in the date maodified field upon editing a cost category field', () => {
        costTypeTable.costCategoryInputField.first().sendKeys(jsonCommonData.textBoxInput.singleChar, protractor.Key.TAB);
        common.retrieveCurrentSystemDate();
        common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
        common.retrieveCurrentSysDateAndAddAMinuteToIt();
        common.verifyRecordedModifiedDate(costTypeTable.dateModified.first());
    })

    it('Verify that the date modified in side panel is updated with the current time & date upon editing a cost category field', () => {
        costTypeTable.settingsIcon.click();
        common.retrieveCurrentSystemDate();
        common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
        common.retrieveCurrentSysDateAndAddAMinuteToIt();
        common.verifyRecordedModifiedDate(costTypeTable.dateModifiedSettingsPanel);
        browserWaitHelper.waitForElement(costTypeTable.closeButton);
        costTypeTable.closeButton.click();
    })

    it("Make sure that leading and trailing spaces are trimmed in cost category field", () => {
        browserWaitHelper.waitForElement(costTypeTable.costCategoryInputField.first());
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.first(), 50)
        costTypeTable.costCategoryInputField.first().sendKeys(jsonCommonData.textBoxInput.singleCharWithLeadingAndTrailingSpace, protractor.Key.TAB);
        common.borderBottomRed(costTypeTable.costCategoryField.get(1));
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.minLength3Char);
    })

    it("Make sure that spaces between the cost category name should not get trimmed in cost category field", () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.first(), 40)
        costTypeTable.costCategoryInputField.first().sendKeys(jsonCostTypesTable.expectedText.spaceBetweenName, protractor.Key.TAB);
        expect(costTypeTable.costCategoryInputField.first().getAttribute("title")).toBe(jsonCostTypesTable.expectedText.spaceBetweenName);
    })

    it("Make sure that leading spaces are trimmed in cost category field", () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.first(), 20)
        costTypeTable.costCategoryInputField.first().sendKeys(jsonCommonData.textBoxInput.singleCharWithLeadingSpace, protractor.Key.TAB);
        costTypeTable.retrieveStringByAttribute(costTypeTable.costCategoryInputField.first(), jsonCommonData.textBoxInput.singleChar);
        common.borderBottomRed(costTypeTable.costCategoryField.get(1));
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.minLength3Char);
    })


    it("Make sure that trailing spaces are trimmed in cost category field", () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.first(), 20)
        costTypeTable.costCategoryInputField.first().sendKeys(jsonCommonData.textBoxInput.singleCharWithTrailingSpace, protractor.Key.TAB);
        costTypeTable.retrieveStringByAttribute(costTypeTable.costCategoryInputField.first(), jsonCommonData.textBoxInput.singleChar);
        common.borderBottomRed(costTypeTable.costCategoryField.get(1));
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.minLength3Char);
    })

    it('User should not be allowed to tab out of the cost category field when its value is empty', () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.first(), 20)
        costTypeTable.costCategoryInputField.first().sendKeys(protractor.Key.TAB);
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.blankInput);
        common.borderBottomRed(costTypeTable.costCategoryField.get(1));
    })

    it('On entering a single character into cost category field, Error message for minimum length has to be displayed', () => {
        costTypeTable.costCategoryInputField.first().sendKeys(jsonCommonData.textBoxInput.singleChar);
        costTypeTable.costCategoryInputField.first().sendKeys(protractor.Key.TAB)
        common.borderBottomRed(costTypeTable.costCategoryField.get(1));
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.minLength3Char);
    })

    it("Verify that error message thrown for minimum length is retained under cost category field until user enters third character", () => {
        costTypeTable.costCategoryInputField.first().sendKeys(jsonCommonData.textBoxInput.singleChar);
        costTypeTable.costCategoryInputField.first().sendKeys(protractor.Key.TAB);
        common.borderBottomRed(costTypeTable.costCategoryField.get(1));
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.minLength3Char);
    })

    it("As soon as the user enters the third character into the cost category field, Error message displayed for minimum length should disappear", () => {
        costTypeTable.costCategoryInputField.first().sendKeys(jsonCommonData.textBoxInput.singleChar).then(() => {
            common.borderBottomBlue(costTypeTable.costCategoryField.get(1));
        })
    })

    it('On entering a maximum character into cost category field, Error message for maximum length has to be displayed', () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.first(), 37)
        costTypeTable.costCategoryInputField.first().sendKeys(jsonCommonData.textBoxInput.input36Characters);
        common.borderBottomRed(costTypeTable.costCategoryField.get(1));
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCostTypesTable.errorString.maxLengthError);
    })

    it("Verify that on clearing a 36th character, Error message displayed for max length under cost category field should disappear", () => {
        costTypeTable.costCategoryInputField.first().sendKeys(protractor.Key.BACK_SPACE);
        common.borderBottomBlue(costTypeTable.costCategoryField.get(1));
    })

    it("Verify that by clearing the cost category name, no error message should be displayed", () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.first(), 40);
        common.borderBottomBlue(costTypeTable.costCategoryField.get(1));
    })

    it('Cost Category field should read alphanumeric and special characters', () => {
        costTypeTable.costCategoryInputField.first().sendKeys(jsonCommonData.textBoxInput.alphaNumericSpecialChar);
        common.borderBottomBlue(costTypeTable.costCategoryField.get(1));
    })

    it('Verify that the tooltip is displayed for cost category name on hover', () => {
        expect(costTypeTable.costCategoryInputField.first().getAttribute("title")).toBe(jsonCommonData.textBoxInput.alphaNumericSpecialChar);
    })

    it('Verify that the lengthy cost category name gets truncated with ellipsis', () => {
        expect(costTypeTable.costCategoryInputField.first().getCssValue("text-overflow")).toBe(jsonCommonData.getCssValue.textOverflow);
    })

    it('Lengthy cost category name should not overlap with the cost type drop down', () => {
        expect(costTypeTable.costCategoryInputField.first().getCssValue("overflow")).toBe(jsonCommonData.getCssValue.overFlow);
    })

    it('User should be able to enter a valid cost category name', () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.first(), 40);
        costTypeTable.costCategoryInputField.first().sendKeys(costCategoryName);
        common.borderBottomBlue(costTypeTable.costCategoryField.get(1));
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

    it("Verify the Cost type drop down menu items content", () => {
        common.compareDropDownMenuItemsWithExpectedListItems(costTypeTable.costTypeDropDown.first(), costTypeTable.costTypeDropDownList.first(), costTypeTable.costTypeDropDownListItemsRow1, jsonCostTypesTable.dropDownListItems.costTypeDropDownListItems)
    })

    it("Ensure that the user is able to navigate through the drop down list items using keyboard arrow keys", () => {
        common.accessingDropDownListItemsUsingArrowKeys(costTypeTable.costTypeDropDown.first(), costTypeTable.costTypeDropDownListItemsRow1);
        costTypeTable.costTypeDropDown.first().click();
    })

    it("Verify that the user should be able to select all the cost type dropdown list items", () => {
        common.validateAccessibilityOfDropDownListItems(costTypeTable.costTypeDropDown.first(), costTypeTable.costTypeDropDownListItemsRow1);
    })

    it("Verify that the user should be able to select the cost type dropdown list items by Keyboard Enter keys", () => {
        costTypeTable.costTypeDropDown.first().sendKeys(protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
        expect(costTypeTable.costTypeDropDownField.first().getText()).toBe(jsonCostTypesTable.expectedText.laborText);
    })

    it("Verify that the user should be able to select the cost type dropdown list items by Keyboard Space keys", () => {
        costTypeTable.costTypeDropDown.first().sendKeys(protractor.Key.SPACE, protractor.Key.ARROW_DOWN, protractor.Key.ARROW_DOWN, protractor.Key.SPACE);
        expect(costTypeTable.costTypeDropDownField.first().getText()).toBe(jsonCostTypesTable.expectedText.equipmentText);
    })

    it('Verify that the respective cost category row is updated with the current time & date in the date maodified field upon editing a cost type field', () => {
        common.retrieveCurrentSystemDate();
        common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
        common.retrieveCurrentSysDateAndAddAMinuteToIt();
        common.verifyRecordedModifiedDate(costTypeTable.dateModified.get(0));
    })

    it('Verify that the date modified in side panel is updated with the current time & date upon editing a cost type field', () => {
        costTypeTable.settingsIcon.click();
        common.retrieveCurrentSystemDate();
        common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
        common.retrieveCurrentSysDateAndAddAMinuteToIt();
        common.verifyRecordedModifiedDate(costTypeTable.dateModifiedSettingsPanel);
        browserWaitHelper.waitForElement(costTypeTable.closeButton);
        costTypeTable.closeButton.click();
    })

    it('Verify the presence and UX of Add button', () => {
        expect(costTypeTable.addButton.getText()).toContain(jsonCommonData.buttonText.add);
        common.retrieveColor(costTypeTable.addButton, "background-color", jsonCostTypesTable.colorCodeRgb.addButtonBgColor, jsonCostTypesTable.colorCodeRgba.addButtonBgColor);
    });

    it('Make sure that the user is able to add a new row upon clicking the add button with default focus in cost category text field', () => {
        costTypeTable.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
        costTypeTable.addButton.click();
        costTypeTable.ensureNewlyAddedLineItemIsInEditStatusAndWaterMark();
        costTypeTable.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
    });

    it("Make sure that the cost category row count is incremented by 1 after creating a new cost category", () => {
        expect(MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication + 1);
    });

    it("Make sure that leading and trailing spaces are trimmed in cost category name field for newly added row", () => {
        costTypeTable.costCategoryInputField.last().sendKeys(jsonCommonData.textBoxInput.singleCharWithLeadingAndTrailingSpace);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderBottomRed(costTypeTable.costCategoryField.last());
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.minLength3Char);
    })

    it("Make sure that spaces between the cost category name should not get trimmed in cost category field for newly added row", () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.last(), 40)
        costTypeTable.costCategoryInputField.last().sendKeys(jsonCostTypesTable.expectedText.spaceBetweenName, protractor.Key.TAB);
        expect(costTypeTable.costCategoryInputField.last().getAttribute("title")).toBe(jsonCostTypesTable.expectedText.spaceBetweenName);
    })

    it("Make sure that leading spaces are trimmed in cost category name field for newly added row", () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.last(), 40)
        costTypeTable.costCategoryInputField.last().sendKeys(jsonCommonData.textBoxInput.singleCharWithLeadingSpace);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        expect(costTypeTable.costCategoryInputField.last().getAttribute("title")).toBe(jsonCommonData.textBoxInput.singleChar);
        common.borderBottomRed(costTypeTable.costCategoryField.last());
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.minLength3Char);
    })

    it("Make sure that trailing spaces are trimmed in cost category name field for newly added row", () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.last(), 40)
        costTypeTable.costCategoryInputField.last().sendKeys(jsonCommonData.textBoxInput.singleCharWithTrailingSpace);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        expect(costTypeTable.costCategoryInputField.last().getAttribute("title")).toBe(jsonCommonData.textBoxInput.singleChar);
        common.borderBottomRed(costTypeTable.costCategoryField.last());
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.minLength3Char);
    })

    it('Make sure more button in a newly added row has only Delete option before adding cost category name ', () => {
        costTypeTable.moreButton.last().click();
        costTypeTable.moreDropDownList.last().getText().then((item) => {
            expect(item).not.toContain(jsonCostTypesTable.expectedText.duplicateText);
            expect(item).toContain(jsonCostTypesTable.expectedText.deleteText);
        })
    });

    it('Hitting TAB without entering the value in the mandatory field, should throw an error message', () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.last(), 40);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderBottomRed(costTypeTable.newCostCategoryNameBorderBottom);
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.blankInput);
    });

    it('User should not be able to add new cost category row without entering value in the mandatory field of an existing newly added cost category', () => {
        costTypeTable.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
        costTypeTable.addButton.click();
        common.borderBottomRed(costTypeTable.newCostCategoryNameBorderBottom);
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.blankInput);
        costTypeTable.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
    });

    it("Make sure that the cost category row count is not incremented by 1 when the user clicks on add button again without saving the existing newly added cost category row", () => {
        expect(MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication);
    });

    it('On entering a single character into newly added cost category name field, Error message for minimum length has to be displayed', () => {
        browser.driver.switchTo().activeElement().sendKeys(jsonCommonData.textBoxInput.singleChar);
        costTypeTable.newCostCategoryName.sendKeys(protractor.Key.TAB)
        common.borderBottomRed(costTypeTable.newCostCategoryNameBorderBottom);
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.minLength3Char);
    })

    it("Verify that the error message thrown for minimum length is retained under newly added cost category name field until user enters third character", () => {
        browser.driver.switchTo().activeElement().sendKeys(jsonCommonData.textBoxInput.singleChar);
        costTypeTable.newCostCategoryName.sendKeys(protractor.Key.TAB);
        common.borderBottomRed(costTypeTable.newCostCategoryNameBorderBottom);
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.minLength3Char);
    })

    it("As soon as the user enters the third character into the newly added cost category name field, Error message displayed for minimum length should disappear", () => {
        browser.driver.switchTo().activeElement().sendKeys(jsonCommonData.textBoxInput.singleChar).then(() => {
            common.borderBottomBlue(costTypeTable.newCostCategoryNameBorderBottom);
        })
    })

    it('On entering a maximum character into the newly added cost category name field, Error message for maximum length has to be displayed', () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.last(), 10);
        costTypeTable.costCategoryInputField.last().sendKeys(jsonCommonData.textBoxInput.input36Characters)
        common.borderBottomRed(costTypeTable.newCostCategoryNameBorderBottom);
        common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCostTypesTable.errorString.maxLengthError);
    })

    it("Verify that on clearing a 36th character, Error message displayed for max length under newly added cost category name field should disappear", () => {
        costTypeTable.costCategoryInputField.last().sendKeys(protractor.Key.BACK_SPACE);
        common.borderBottomBlue(costTypeTable.newCostCategoryNameBorderBottom);
    })

    it("Verify that by clearing the cost category name of the newly added row, no error message should be displayed", () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.last(), 37);
        common.borderBottomBlue(costTypeTable.newCostCategoryNameBorderBottom);
    })

    it('Newly added cost category name field should read alphanumeric and special characters', () => {
        costTypeTable.costCategoryInputField.last().sendKeys(jsonCommonData.textBoxInput.alphaNumericSpecialChar);
        common.borderBottomBlue(costTypeTable.newCostCategoryNameBorderBottom);
    })

    it('Verify that the tooltip is displayed on the newly added cost category name field on hover', () => {
        expect(costTypeTable.newCostCategoryName.getAttribute("title")).toBe(jsonCommonData.textBoxInput.alphaNumericSpecialChar);
    })

    it('Verify that the lengthy cost category name gets truncated with ellipsis', () => {
        expect(costTypeTable.newCostCategoryName.getCssValue("text-overflow")).toBe(jsonCommonData.getCssValue.textOverflow);
    })

    it('Lengthy cost category name should not overlap with the cost type drop down', () => {
        expect(costTypeTable.newCostCategoryName.getCssValue("overflow")).toBe(jsonCommonData.getCssValue.overFlow);
    })

    it('User should be able to enter a valid cost category name', () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.last(), 36);
        costTypeTable.costCategoryInputField.last().sendKeys(newCostCategoryName);
        costTypeTable.newCostCategoryName.getAttribute("ng-reflect-model").then((retrievedCostCategoryName) => {
            MyGlobals.costCategoryName = retrievedCostCategoryName
        })
        common.borderBottomBlue(costTypeTable.newCostCategoryNameBorderBottom);
    })

    it("Ensure that the user is able to select a drop down", () => {
        costTypeTable.costTypeDropDown.last().sendKeys(protractor.Key.SPACE, protractor.Key.ARROW_DOWN, protractor.Key.ARROW_DOWN, protractor.Key.SPACE);
    })

    it('Upon clicking enter or hitting tab to save a row, current system date should get displayed at Date modified column', () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.retrieveCurrentSystemDate();
        common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
        common.retrieveCurrentSysDateAndAddAMinuteToIt();
        common.verifyRecordedModifiedDate(costTypeTable.dateModified.last());
    })

    it('Upon clicking enter or hitting tab to save a row, current system date should get displayed at Date modified field in side panel', () => {
        costTypeTable.settingsIcon.click();
        common.retrieveCurrentSystemDate();
        common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
        common.retrieveCurrentSysDateAndAddAMinuteToIt();
        common.verifyRecordedModifiedDate(costTypeTable.dateModified.last());
        browserWaitHelper.waitForElement(costTypeTable.closeButton);
        costTypeTable.closeButton.click();
    })

    xit("Verify that clicking on a cost type combo-box should open the drop down list if it is closed and close the drop down list if it is open", () => {
        common.clickOnComboBoxToOpenOrCloseDropDownList(costTypeTable.costTypeDropDown.last(), costTypeTable.costTypeDropDownList.last());
    })

    xit("Verify that pressing the enter key when a cost type combo-box has focus should open the drop down list if it is closed and close the dropdown if it is open", () => {
        common.validateKeyboardAccessibilityOfComboBox(costTypeTable.costCategoryInputField.last(), protractor.Key.ENTER, costTypeTable.costTypeDropDownList.last());
    })

    xit("Verify that pressing the space-bar key when a cost type combo-box has focus should open the drop down list if it is closed and close the dropdown if it is open", () => {
        common.validateKeyboardAccessibilityOfComboBox(costTypeTable.costCategoryInputField.last(), protractor.Key.SPACE, costTypeTable.costTypeDropDownList.last());
    })

    xit("Verify that the user is able to get rid of the Cost type drop down by clicking away from it", () => {
        common.clickAwayFromDropDownListtoCloseDropDownlist(costTypeTable.costTypeDropDown.last(), costTypeTable.costTypeDropDownList.last(), costTypeTable.pageHeader);
    })

    it("Verify the newly added rows cost type drop down menu items content", () => {
        costTypeTable.verifyNewCostCategoryRowDropdownListItems();
    })

    it("Clicking on a newly added rows dropdown list item, should populate the selected value in the appropriate cost type drop down.", () => {
        costTypeTable.ensureEachDropdownListItemInNewlyAddedRowIsClickable();
    })

    it("Ensure that the user is able to navigate through the drop down list items using keyboard arrow keys", () => {
        costTypeTable.ensureAccessibiltyOfNewRowCostTypeListItemsThroughArrowKeys();
    })

    it("Verify that the user should be able to select the newly added cost type dropdown list items by Keyboard Enter keys", () => {
        costTypeTable.costTypeDropDown.last().sendKeys(protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
        costTypeTable.retrieveString(costTypeTable.costTypeDropDown.last(), jsonCostTypesTable.expectedText.laborText);
    })

    it("Verify that the user should be able to select the newly added cost type dropdown list items by Keyboard Space keys", () => {
        costTypeTable.costTypeDropDown.last().sendKeys(protractor.Key.SPACE, protractor.Key.ARROW_DOWN, protractor.Key.ARROW_DOWN, protractor.Key.SPACE);
        costTypeTable.retrieveString(costTypeTable.costTypeDropDown.last(), jsonCostTypesTable.expectedText.equipmentText);
    })

    it('Verify that the cost category name does not accept duplications', () => {
        costTypeTable.addButton.click().then(() => {
            costTypeTable.costCategoryInputField.last().sendKeys(MyGlobals.costCategoryName);
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
            common.borderBottomRed(costTypeTable.newCostCategoryNameBorderBottom);
            common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCostTypesTable.errorString.duplicationError);
        })
    });

    it('Verify that the user is able to delete a cost category row which has an error message associated with it', () => {
        costTypeTable.moreButton.last().click();
        expect(costTypeTable.moreDropDownList.last().isDisplayed()).toBeTruthy();
        costTypeTable.deleteOption.last().click();
    })

    it('More button should have only duplicate option when the cost category row count is less than 1', () => {
        costTypeTable.MakeSureMoreButtonHasOnlyDuplicateOptionWhenRowCountIsOne();
    })

    it('Verify that the user is able to navigate through the the more menu option using arrow down key and delete a cost category using Enter key', () => {
        costTypeTable.addMultipleCostCategory();
        costTypeTable.ensureAbsenceOfCostCategoryThatIsDeletedThroughKeybboardAction(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    })

    it('Verify that the user is able to navigate through the the more menu option using arrow down key and delete a cost category using Space key', () => {
        costTypeTable.addMultipleCostCategory();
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
        browserWaitHelper.waitForElement(costTypeTable.labelDateModified);
        expect(costTypeTable.settingsPanel.isDisplayed()).toBeTruthy();
    })

    it('Verify that clicking on the X icon closes the side panel', () => {
        expect(costTypeTable.closeButton.isDisplayed()).toBeTruthy();
        costTypeTable.closeButton.click();
    })

    it('Verify the labels of settings panel', () => {
        costTypeTable.settingsIcon.click().then(() => {
            browserWaitHelper.waitForElement(costTypeTable.labelDateModified);
            expect(costTypeTable.labelDateModified.getText()).toBe(jsonCostTypesTable.settingsPanelLabels.dateModified);
            expect(costTypeTable.labelLastModifiedBy.getText()).toBe(jsonCostTypesTable.settingsPanelLabels.lastModifiedBy);
            expect(costTypeTable.labelCreatedOn.getText()).toBe(jsonCostTypesTable.settingsPanelLabels.createdOn);
        })
    })

    it('Verify that clicking/ Hitting Enter/ Hitting Space bar on pencil table name changes to display its edit status', () => {
        expect(costTypeTable.pencilIcon.isDisplayed()).toBeTruthy();
        costTypeTable.pencilIcon.click();
        common.borderBottomBlue(costTypeTable.tableNameBarSettingsPanel);
        costTypeTable.pencilIcon.sendKeys(protractor.Key.ENTER);
        common.borderBottomBlue(costTypeTable.tableNameBarSettingsPanel);
        costTypeTable.pencilIcon.sendKeys(protractor.Key.SPACE);
        common.borderBottomBlue(costTypeTable.tableNameBarSettingsPanel);
    })

    it("Make sure that leading and trailing spaces are trimmed in cost type table name field", () => {
        common.clearTextUsingBackspace(costTypeTable.tableNameInputTextBox, 30);
        costTypeTable.tableNameInputTextBox.sendKeys(jsonCommonData.textBoxInput.singleCharWithLeadingAndTrailingSpace);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderBottomRed(costTypeTable.tableNameBarSettingsPanel);
        common.retrieveErrorString(costTypeTable.tableNameErrorSettingsPanel, jsonCommonData.errorString.minLength3Char);
    })

    it("Make sure that spaces between the cost type table name field should not get trimmed in cost type table field", () => {
        common.clearTextUsingBackspace(costTypeTable.tableNameInputTextBox, 40)
        costTypeTable.tableNameInputTextBox.sendKeys(jsonCostTypesTable.expectedText.spaceBetweenName, protractor.Key.TAB);
        expect(costTypeTable.tableNameInputTextBox.getAttribute("title")).toBe(jsonCostTypesTable.expectedText.spaceBetweenName);
    })

    it("Make sure that leading spaces are trimmed in cost type table name field", () => {
        common.clearTextUsingBackspace(costTypeTable.tableNameInputTextBox, 30);
        costTypeTable.tableNameInputTextBox.sendKeys(jsonCommonData.textBoxInput.singleCharWithLeadingSpace);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderBottomRed(costTypeTable.tableNameBarSettingsPanel);
        common.retrieveErrorString(costTypeTable.tableNameErrorSettingsPanel, jsonCommonData.errorString.minLength3Char);
    })

    it("Make sure that trailing spaces are trimmed in cost type table name field", () => {
        common.clearTextUsingBackspace(costTypeTable.tableNameInputTextBox, 30);
        costTypeTable.tableNameInputTextBox.sendKeys(jsonCommonData.textBoxInput.singleCharWithTrailingSpace);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderBottomRed(costTypeTable.tableNameBarSettingsPanel);
        common.retrieveErrorString(costTypeTable.tableNameErrorSettingsPanel, jsonCommonData.errorString.minLength3Char);
    })

    it('User should not be able to tab out of the cost type table name field when it is empty', () => {
        common.clearTextUsingBackspace(costTypeTable.tableNameInputTextBox, 36);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.retrieveErrorString(costTypeTable.tableNameErrorSettingsPanel, jsonCommonData.errorString.blankInput);
        common.borderBottomRed(costTypeTable.tableNameBarSettingsPanel);
    })

    it('On entering a single character into cost type table name field, Error message for minimum length has to be displayed', () => {
        costTypeTable.tableNameInputTextBox.sendKeys(jsonCommonData.textBoxInput.singleChar);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderBottomRed(costTypeTable.tableNameBarSettingsPanel);
        common.retrieveErrorString(costTypeTable.tableNameErrorSettingsPanel, jsonCommonData.errorString.minLength3Char);
    })

    it("Verify that error message thrown for minimum length is retained under cost type table name field until user enters third character", () => {
        costTypeTable.tableNameInputTextBox.sendKeys(jsonCommonData.textBoxInput.singleChar);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderBottomRed(costTypeTable.tableNameBarSettingsPanel);
        common.retrieveErrorString(costTypeTable.tableNameErrorSettingsPanel, jsonCommonData.errorString.minLength3Char);
    })

    it("As soon as the user enters third character into the cost type table name field, Error message displayed for minimum length should disappear", () => {
        costTypeTable.tableNameInputTextBox.sendKeys(jsonCommonData.textBoxInput.singleChar);
        common.borderBottomBlue(costTypeTable.tableNameBarSettingsPanel);
    })

    it('On entering a maximum character into cost type table name field, Error message for maximum length has to be displayed', () => {
        common.clearTextFieldAndInputText(costTypeTable.tableNameInputTextBox, jsonCommonData.textBoxInput.input101Characters);
        common.borderBottomRed(costTypeTable.tableNameBarSettingsPanel);
        common.retrieveErrorString(costTypeTable.tableNameErrorSettingsPanel, jsonCommonData.errorString.maxLength100char);
    })

    it("Verify that on clearing a 101th character, Error message displayed for max length under cost type table input field should disappear", () => {
        costTypeTable.tableNameInputTextBox.sendKeys(protractor.Key.BACK_SPACE);
        common.borderBottomBlue(costTypeTable.tableNameBarSettingsPanel);
    })

    it("Verify that by clearing the cost type table name field, no error message should be displayed", () => {
        common.deleteText(costTypeTable.tableNameInputTextBox);
        common.borderBottomBlue(costTypeTable.tableNameBarSettingsPanel);
    })

    it('Maximum number of characters accepted by cost type table name field is 100', () => {
        common.clearTextFieldAndInputText(costTypeTable.tableNameInputTextBox, jsonCommonData.textBoxInput.input100Characters);
        common.borderBottomBlue(costTypeTable.tableNameBarSettingsPanel);
    })

    it('Cost type table name field should read alphanumeric and special characters as well', () => {
        common.clearTextFieldAndInputText(costTypeTable.tableNameInputTextBox, jsonCommonData.textBoxInput.alphaNumericSpecialChar);
        common.borderBottomBlue(costTypeTable.tableNameBarSettingsPanel);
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

    it('On clicking "COST TYPES" breadcrumb, it should take the user to libraries landing page with cost type row under system level table section in expanded state', () => {
        common.clickOnElement(costTypeTable.costTypesBreadCrumb);
        expect(libraries.costLibrarySectionHeader.getText()).toBe(jsonCostLibrarySectionData.headers.CLSectionHeader);
        common.mouseMove(systemLevelTables.costTypeTableSubmenu);
        expect(systemLevelTables.expandCollapseIcon.first().getAttribute("class")).toBe(jsonSystemLevelTable.expandCollapseIcon.collapse);
    })

    it('Make sure that the edited cost type table name gets reflected in cost types sub menu', () => {
        expect(systemLevelTables.costTypeTableSubmenu.getText()).toBe(jsonCommonData.textBoxInput.inputAlphanumeric);
        common.mouseMove(systemLevelTables.costTypeTableSubmenu);
        systemLevelTables.costTypeTableSubmenu.click();
    })

    it('Error message should display when user clicks cost type drop down for the newly added row before entering cost category name', () => {
        browser.sleep(5000).then(() => {
            costTypeTable.addButton.click().then(() => {
                costTypeTable.costTypeDropDown.last().click().then(() => {
                    common.borderBottomRed(costTypeTable.costCategoryField.last());
                    common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.blankInput);
                    expect(costTypeTable.dateModified.last().getText()).toBe("");
                })
            })
        })
        costTypeTable.moreButton.last().click();
        costTypeTable.deleteOption.last().click();
    })

    xit('Red border bottom should display when user clicks away from the cost type drop down for newly added row after entering cost category name', () => {
        costTypeTable.addButton.click().then(() => {
            costTypeTable.costCategoryInputField.last().sendKeys(jsonCostTypesTable.costTypeTable.crumbTitle);
        })
        costTypeTable.moreButton.last().click().then(() => {
            common.borderBottomRed(costTypeTable.costTypeDropDown.last());
            expect(costTypeTable.dateModified.last().getText()).toBe("");
            costTypeTable.deleteOption.last().click();
        })
    })

    xit('Make sure that the cost category field is case insensitive', () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.get(1), 36);
        costTypeTable.costCategoryInputField.get(1).sendKeys(jsonCostTypesTable.costTypeTable.crumbTitle, protractor.Key.TAB).then(() => {
            costTypeTable.addButton.click().then(() => {
                costTypeTable.costCategoryInputField.last().sendKeys(jsonCostTypesTable.costTypeTable.crumbTitleLowerCase, protractor.Key.TAB).then(() => {
                    browser.sleep(3000);
                    common.borderBottomRed(costTypeTable.costCategoryField.last());
                    common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCostTypesTable.errorString.duplicationError);
                })
            })
        })
    })

    xit('Upon clicking enter or hitting tab after entering cost type table name, current system date and time should get updated at Date modified field in side panel', () => {
        costTypeTable.settingsIcon.click();
        costTypeTable.tableNameInputTextBox.sendKeys(jsonCommonData.textBoxInput.singleChar, protractor.Key.TAB);
        common.retrieveCurrentSystemDate();
        common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
        common.retrieveCurrentSysDateAndAddAMinuteToIt();
        common.verifyRecordedModifiedDate(costTypeTable.dateModifiedSettingsPanel);
        costTypeTable.closeButton.click();
    })

    xit('Hitting TAB without entering the value in the existing cost category field, should throw an error message', () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.first(), 40);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        common.borderBottomRed(costTypeTable.costCategoryField);
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.blankInput);
    })

    xit('User should not be able to add new cost category row without entering value in the existing cost category field', () => {
        costTypeTable.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
        costTypeTable.addButton.click();
        common.borderBottomRed(costTypeTable.costCategoryField);
        common.retrieveErrorString(costTypeTable.costCategoryError, jsonCommonData.errorString.blankInput);
        costTypeTable.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
    });

    xit("Make sure that the cost category row count is not incremented by 1 when the user clicks on add button again without saving the existing added cost category row", () => {
        expect(MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication);
    });

    it('Verify that pressing esc key new row should get deleted', () => {
        costTypeTable.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
        costTypeTable.addButton.click().then(() => {
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ESCAPE);
            browserWaitHelper.waitForInvisibilityOfElement(costTypeTable.snackBar);
            costTypeTable.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
            expect(MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication);
        })
    })

    it('Verify that pressing esc key the edited cost category name should restore the previous name', () => {
        common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.first(), 40);
        costTypeTable.costCategoryInputField.first().sendKeys(common.fnRandomChar(), protractor.Key.TAB).then(() => {
            costTypeTable.costCategoryInputField.first().getAttribute("title").then((items) => {
                const Text = items;
                common.clearTextUsingBackspace(costTypeTable.costCategoryInputField.first(), 40);
                browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ESCAPE).then(() => {
                    expect(costTypeTable.costCategoryInputField.first().getAttribute("title")).toBe(Text);
                })
            })
        })
    })

    it('Verify that pressing esc key after entering cost category name the new row should not get deleted and name should still remain', () => {
        costTypeTable.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
        costTypeTable.addButton.click().then(() => {
            costTypeTable.costCategoryInputField.last().sendKeys(common.fnRandomChar());
            costTypeTable.costCategoryInputField.last().getAttribute("title").then((items) => {
                const Text = items;
                browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ESCAPE);
                expect(costTypeTable.costCategoryInputField.last().getAttribute("title")).toBe(Text);
                costTypeTable.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
                expect(MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication);
            })
        })
    })

    it('Create a cost category in cost type table', () => {
        costTypeTable.addButton.click().then(() => {
            costTypeTable.costCategoryInputField.last().sendKeys(common.fnRandomChar()).then(() => {
                costTypeTable.costCategoryInputField.last().getAttribute("title").then((items) => {
                    MyGlobals.costCategoryName = items;
                    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
                    costTypeTable.costTypeDropDown.last().sendKeys(protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
                })
            })
        })
    })

    it('Snackbar should be displayed with UNDO option, after the user deletes a Cost category', () => {
        costTypeTable.moreButton.last().click();
        costTypeTable.deleteOption.last().click();
        expect(costTypeTable.snackBar.getText()).toBe(jsonCostTypesTable.snackBar.snackBarDeleteText);
        expect(costTypeTable.snackBarUndo.getText()).toBe(jsonCostTypesTable.snackBar.snackBarUndoText);
    })

    it('Deleted cost category should be restored in cost type table upon clicking Undo in the snackbar ', () => {
        costTypeTable.snackBarUndo.click().then(() => {
            expect(costTypeTable.costCategoryInputField.last().getAttribute("title")).toBe(MyGlobals.costCategoryName);
        })
    })

    it('User should be able to navigate to cost libraries landing page from navigation panel', () => {
        navigationHelper.navigateToCostLibrariesPage();
    })

    it('Create a new cost library', () => {
        costLibraryCreationWizard.createNewCostLibraryWithDynamicCLName();
    })

    it('Add a new row by clicking on to add button', () => {
        browserWaitHelper.waitForElement(itemsAssemblies.costLibraryName);
        itemsAssemblies.addButton.click();
    });

    it("Verify that the user is able to enter a valid text in the item code text field and save the row by clicking outside", () => {
        itemsAssemblies.itemCodeInputText.sendKeys(newItemCode1).then(() => {
            itemsAssemblies.itemCodeInputText.getText().then((itemCode) => {
                MyGlobals.newItemCode = itemCode
            })
        })
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB).then(() => {
            browser.sleep(15000).then(() => {
            })
        });
    })

    it('Verify that the user is able to select the recently created cost category from the drop down list', () => {
        itemsAssemblies.costCategoryDropDown.first().click().then(() => {
            expect(itemsAssemblies.costCategoryDropDownList.last().getText()).toBe(MyGlobals.costCategoryName).then(() => {
                itemsAssemblies.costCategoryDropDownCheckBox.last().click();
            })
        })
    })

    it('User should be able to navigate to cost libraries landing page from navigation panel', () => {
        navigationHelper.navigateToCostLibrariesPage();
    })

    it('User should be able to expand the cost type row by clicking on the respective expand/collapse icon', () => {
        browser.sleep(3000);
        common.mouseMove(systemLevelTables.expandCollapseIcon.first());
        systemLevelTables.expandCollapseIcon.first().click();
    })

    it('Click on cost type table to navigate to its respective page', () => {
        systemLevelTables.costTypeTableSubmenu.click();
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
        expect(costTypeTable.costTypesBreadCrumb.getText()).toBe(jsonCostTypesTable.costTypeTable.crumbTitle);
    });

    it('Snackbar should be displayed with UNDO option, after the user deletes a Cost category', () => {
        costTypeTable.moreButton.last().click();
        costTypeTable.deleteOption.last().click();
        expect(costTypeTable.snackBar.getText()).toBe(jsonCostTypesTable.snackBar.snackBarDeleteText);
        expect(costTypeTable.snackBarUndo.getText()).toBe(jsonCostTypesTable.snackBar.snackBarUndoText);
    })

    it('Verify the deleted cost category is not displayed in the cost type table', () => {
        costTypeTable.retrieveCostCategoryList();
        expect(MyGlobals.costCategoryListItems).not.toContain(MyGlobals.costCategoryName);
    })

    it('User should be able to navigate to cost libraries landing page from navigation panel', () => {
        navigationHelper.navigateToCostLibrariesPage();
    })

    it('Click on the recently created CL tile', () => {
        costTypeTable.selectingCLTileWithSpecificName();
    })

    it('Verify the deleted cost category is still displayed in the existing drop down list in items page', () => {
        browser.sleep(9000).then(() => {
            itemsAssemblies.costCategoryDropDown.first().click().then(() => {
                itemsAssemblies.costCategoryDropDownField.first().getText().then((txt) => {
                    const List = [];
                    List.push(txt);
                    MyGlobals.costCategoryDropDownList = List;
                    expect(itemsAssemblies.costCategoryDropDownList.last().getText()).toBe(MyGlobals.costCategoryName)
                })
            })
        })
    })

    it('Select the duplicate option for the existing item', () => {
        itemsAssemblies.moreButton.first().click();
        itemsAssemblies.duplicateOption.first().click().then(() => {
            browser.sleep(9000);
        })
    })

    it("Verify that the user is able to enter a valid text in the item code text field and save the row by clicking outside", () => {
        itemsAssemblies.itemCodeInputText.sendKeys(newItemCode3).then(() => {
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB).then(() => {
                browser.sleep(9000).then(() => {
                })
            });
        })
    })

    it('Verify the deleted cost category is displayed to the duplicated row item in the items page', () => {
        itemsAssemblies.costCategoryDropDown.first().click().then(() => {
        expect(itemsAssemblies.costCategoryDropDownList.getText()).toContain(MyGlobals.costCategoryDropDownList);
        })
    })

    it('Add a new row by clicking on to add button', () => {
        itemsAssemblies.addButton.click();
    });

    it("Verify that the user is able to enter a valid text in the item code text field and save the row by clicking outside", () => {
        itemsAssemblies.itemCodeInputText.first().sendKeys(newItemCode2).then(() => {
            itemsAssemblies.itemCodeInputText.first().getText().then((itemCode) => {
                MyGlobals.newItemCode = itemCode
            })
        }).then(() => {
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB)
            browser.sleep(9000).then(() => {
            })
        })
    });

    it('Verify the newly created item drop down list should not have the deleted cost category', () => {
        itemsAssemblies.costCategoryDropDown.first().click().then(() => {
            console.log(MyGlobals.costCategoryName);
            expect(itemsAssemblies.costCategoryDropDownList.getText()).not.toContain(MyGlobals.costCategoryName);
        })
    })

    it('User should be able to navigate to cost libraries landing page from navigation panel', () => {
        navigationHelper.navigateToCostLibrariesPage();
    })

    it('User should be able to expand the cost type row by clicking on the respective expand/collapse icon', () => {
        browser.sleep(3000);
        common.mouseMove(systemLevelTables.expandCollapseIcon.first());
        systemLevelTables.expandCollapseIcon.first().click();
    })

    it('Click on cost type table to navigate to its respective page', () => {
        systemLevelTables.costTypeTableSubmenu.click();
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
        expect(costTypeTable.costTypesBreadCrumb.getText()).toBe(jsonCostTypesTable.costTypeTable.crumbTitle);
    });

    it('Verify that the user is able to create a new cost category with the name that has been deleted previously', () => {
        costTypeTable.addButton.click();
        costTypeTable.costCategoryInputField.last().sendKeys(MyGlobals.costCategoryName, protractor.Key.TAB);
        costTypeTable.costTypeDropDown.last().sendKeys(protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
        expect(costTypeTable.costCategoryInputField.last().getAttribute("title")).toBe(MyGlobals.costCategoryName);
    })

})
