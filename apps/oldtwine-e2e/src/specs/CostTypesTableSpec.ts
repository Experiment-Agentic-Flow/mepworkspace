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

const jsonCommonData = require('../testData/commonData.json');
const jsonCompanyDivisions = require('../testData/divisionsCompanySettingsData.json');
const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');
const jsonCostTypesTable = require('../testData/costTypesTableData.json');
const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json');
const firefoxSupport = require('../../../../node_modules/protractor-firefox-support/support.js');

const costCategoryName = common.fnRandomChar();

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
    })

    it('User should be able to expand the cost type row by clicking on the respective expand/collapse icon', () => {
        browser.sleep(3000);
        systemLevelTables.expandCollapseIcon.first().click();
    })

    it('Click on cost type table to navigate to its respective page', () => {
        systemLevelTables.tableRow1Submenu.click();
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
        expect(costTypeTable.costTypesBreadCrumb.getText()).toBe(jsonCostTypesTable.costTypeTable.crumbTitle);
    });

    it('Verify the UX of cost type bread crumb', () => {
        common.retrieveColor(costTypeTable.costTypesBreadCrumb, "color", jsonCostTypesTable.colorCodeRgb.costTypeBreadCrumbColor, jsonCostTypesTable.colorCodeRgba.costTypeBreadCrumbColor);
        expect(costTypeTable.costTypeTextTitle.getText()).toBe(jsonCostTypesTable.costTypeTable.textTitle);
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

    it("Verify that the user is able to get rid of the More drop down by clicking away from it", () => {
        costTypeTable.costTypeTextTitle.click();
    })

    it("Verify the more drop down menu item\'s content", () => {
        common.compareDropDownMenuItemsWithExpectedListItems(costTypeTable.moreButton.first(), costTypeTable.moreButtonDropDownList.first(), costTypeTable.moreDropDownListItemsRow1, jsonCostTypesTable.dropDownListItems.moreButtonDropDownListItems)
    })

    // it("Verify that the user is able to select more drop down option through keyboard action", () => {
    //     costTypeTable.moreButton.first().sendKeys(protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.TAB, protractor.Key.ENTER)
    // })

    // it("Verify that the user is able to navigate through the drop-down list items using arrow down key and select an option from the drop down", () => {
    //     costTypeTable.moreButton.first().sendKeys(protractor.Key.ENTER, protractor.Key.DOWN, protractor.Key.ENTER)
    // })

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
        // browser.actions().mouseMove(systemLevelTables.tableRow1Submenu).perform();
        systemLevelTables.tableRow1Submenu.click();
        browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
        expect(costTypeTable.costTypesBreadCrumb.getText()).toBe(jsonCostTypesTable.costTypeTable.crumbTitle);
    });

    it('Verify that clicking on cost category input field changes to display its edit status', () => {
        browser.sleep(2000);
        costTypeTable.costCategoryInputField.first().click();
        common.borderbottomblue(costTypeTable.costCategoryField);
    })

    it('User should not be allowed to tab out of the cost category field when it\'s value is empty', () => {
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
        // common.clearTextFieldAndInputText(costTypeTable.costCategoryInputField.first(), jsonCommonData.textBoxInput.inputAlphanumeric);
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
        common.deleteText(costTypeTable.costCategoryInputField.first());
        costTypeTable.unsupportedCharCostCategory(costTypeTable.costCategoryInputField.first(), costTypeTable.costCategoryError, costTypeTable.costCategoryField);
    })

    it('Verify that the lengthy cost category name gets truncated with ellipsis', () => {
        expect(costTypeTable.costCategoryInputField.first().getCssValue("text-overflow")).toBe(jsonCommonData.getCssValue.textOverflow);
    })

    it('Lengthy cost category name should not overlap with the cost type drop down', () => {
        expect(costTypeTable.costCategoryInputField.first().getCssValue("overflow")).toBe(jsonCommonData.getCssValue.overFlow);
    })

    it('User should be able to enter a valid cost category name', () => {
        common.clearTextFieldAndInputText(costTypeTable.costCategoryInputField.first(), costCategoryName);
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
        common.clickAwayFromDropDownListtoCloseDropDownlist(costTypeTable.costTypeDropDown.first(), costTypeTable.costTypeDropDownList.first(), costTypeTable.costTypeTextTitle);
    })

    it("Verify the Cost type drop down menu item\'s content", () => {
        common.compareDropDownMenuItemsWithExpectedListItems(costTypeTable.costTypeDropDown.first(), costTypeTable.costTypeDropDownList.first(), costTypeTable.costTypeDropDownListItems, jsonCostTypesTable.dropDownListItems.costTypeDropDownListItems)
    })

    // it("Clicking on a dropdown list item, should populate the selected value in the appropriate cost type drop down.", () => {
    //     costTypeTable.costTypeDropDown.first().click().then(() => {
    //         costTypeTable.costTypeDropDownListItemOther.click().then(() => {
    //             expect(costTypeTable.costTypeDropDownNameRow1.getText()).toBe(jsonCostTypesTable.expectedText.otherText);
    //         })
    //     })
    // })

    it("On hovering over each suggestion box in the dropdown should change colour.", () => {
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
    })

    it("Verify that the user should be able to select the cost type dropdown list items by Keyboard Space keys", () => {
        costTypeTable.costTypeDropDown.first().sendKeys(protractor.Key.SPACE, protractor.Key.ARROW_DOWN, protractor.Key.SPACE);
    })

    // it('Verify the presence and UX of Add button', () => {
    //     expect(costTypeTable.addButton.isPresent()).toBeTruthy();
    //     expect(costTypeTable.addButton.getText()).toContain(jsonCostTypesTable.addButton.text);
    //     expect(costTypeTable.addButton.getCssValue("background-color")).toBe(jsonCostTypesTable.addButton.backgroundColor);
    // });

    // it('Make sure the user is able to add a new row upon clicking the add button with default focus in cost category text field', () => {
    //     costTypeTable.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
    //     costTypeTable.ensureNewlyAddedLineItemIsInEditStatus();
    //     common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    //     costTypeTable.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
    // });

    // it("Make sure that the cost category row count is incremented by 1 after creating a new cost category", () => {
    //     expect(MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication + 1);
    // });

    // it('Make sure more button in a newly added row has only Delete option before adding cost category name ', () => {
    //     costTypeTable.moreButton.last().click();
    //     costTypeTable.moreButtonDropDownList.last().getText().then((item) => {
    //         expect(item).not.toContain(jsonCostTypesTable.expectedText.duplicateText);
    //     })
    // });

    // it('User should be able to see placeholder texts in both cost category field and cost type dropdown in the newly added row', () => {
    //     expect(costTypeTable.newCostCategoryName.getAttribute("placeholder")).toBe(jsonCostTypesTable.newTableRow.costCategoryPlaceholder);
    //     expect(costTypeTable.costTypePlaceholder.first().getText()).toContain(jsonCostTypesTable.newTableRow.costTypePlaceholder);
    // });

    // it('Hitting TAB without entering the value in the mandatory field, should throw an error message', async () => {
    //     browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    //     common.borderbottomred(costTypeTable.newcostCategoryFieldError);
    //     common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.blankInput);
    // });

    // it('User should not be able to add new cost category row without entering value in the mandatory field of an already existing newly added cost category', () => {
    //     costTypeTable.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
    //     costTypeTable.addButton.click();
    //     common.borderbottomred(costTypeTable.newcostCategoryFieldError);
    //     common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.blankInput);
    //     costTypeTable.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
    // });

    // it("Make sure that the cost category row count is not incremented by 1 when the user clicks on add button again without saving the existing newly added cost category row", () => {
    //     expect(MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication);
    // });

    // it('On entering a single character into cost category field, Error message for minimum length has to be displayed', () => {
    //     common.clearTextFieldAndInputText(costTypeTable.newCostCategoryName, jsonCompanyDivisions.companyDivisionsTextInput.singleCharacter);
    //     browser.actions().sendKeys(protractor.Key.TAB).perform();
    //     common.borderbottomred(costTypeTable.newCostCategoryNameBorderBottom);
    //     common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.minLength3Char);
    // })

    // it("Verify that error message thrown for minimum length is retained under cost category field until user enters third character", () => {
    //     costTypeTable.newCostCategoryName.sendKeys(jsonCommonData.textBoxInput.singleChar);
    //     browser.actions().sendKeys(protractor.Key.TAB).perform();
    //     common.borderbottomred(costTypeTable.newCostCategoryNameBorderBottom);
    //     common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCommonData.errorString.minLength3Char);
    // })

    // it("As soon as the user enters third character into the cost category field, Error message displayed for minimum length should disappear", () => {
    //     costTypeTable.newCostCategoryName.sendKeys(jsonCommonData.textBoxInput.singleChar);
    //     common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    // })

    // it('On entering a maximum character into cost category field, Error message for maximum length has to be displayed', () => {
    //     common.clearTextFieldAndInputText(costTypeTable.newCostCategoryName, jsonCommonData.textBoxInput.input31Characters);
    //     common.borderbottomred(costTypeTable.newCostCategoryNameBorderBottom);
    //     common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCostTypesTable.errorString.maxLengthError);
    // })

    // it("Verify that on clearing a 31th character, Error message displayed for max length under cost category field should disappear", () => {
    //     costTypeTable.newCostCategoryName.sendKeys(protractor.Key.BACK_SPACE);
    //     common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    // })

    // it("Verify that by clearing the cost category name, no error message should be displayed", () => {
    //     common.deleteText(costTypeTable.newCostCategoryName);
    //     common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    // })

    // it('Maximum number of characters accepted by Cost Category field is 30', () => {
    //     common.clearTextFieldAndInputText(costTypeTable.newCostCategoryName, jsonCommonData.textBoxInput.input30Characters);
    //     common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    // })

    // it('Cost Category field should read alphanumeric characters', () => {
    //     common.clearTextFieldAndInputText(costTypeTable.newCostCategoryName, jsonCommonData.textBoxInput.inputAlphanumeric);
    //     common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    // })

    // it('Verify that the tooltip is displayed for cost category name on hover', () => {
    //     expect(costTypeTable.newCostCategoryName.getAttribute("title")).toBe(jsonCommonData.textBoxInput.inputAlphanumeric);
    // })

    // it('Cost Category field should read some of the specified special characters', () => {
    //     common.clearTextFieldAndInputText(costTypeTable.newCostCategoryName, jsonCompanyDivisions.companyDivisionsTextInput.acceptedSplCharacters);
    //     common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    // })

    // it('Error message should be displayed when the user enters unsupported characters in Cost Category field', () => {
    //     common.deleteText(costTypeTable.newCostCategoryName);
    //     costTypeTable.unsupportedCharCostCategory(costTypeTable.newCostCategoryName, costTypeTable.newcostCategoryFieldError);
    // })

    // it('Verify that the lengthy cost category name gets truncated with ellipsis', () => {
    //     expect(costTypeTable.newCostCategoryName.getCssValue("text-overflow")).toBe(jsonCompanyDivisions.companyDivisionsTextInput.ellipSis);
    // })

    // it('Lengthy cost category name should not overlap with the cost type drop down', () => {
    //     expect(costTypeTable.newCostCategoryName.getCssValue("overflow")).toBe(jsonCommonData.getCssValue.overFlow);
    // })

    // it('User should be able to enter a valid cost category name', () => {
    //     common.clearTextFieldAndInputText(costTypeTable.newCostCategoryName, common.fnRandomChar());
    //     costTypeTable.newCostCategoryName.getAttribute("ng-reflect-model").then((txt) => {
    //         MyGlobals.ccName = txt
    //     })
    //     common.borderbottomblue(costTypeTable.newCostCategoryNameBorderBottom);
    // })

    // it('Upon clicking enter or hitting tab, current system date should get displayed at Date modified column', () => {
    //     browser.actions().sendKeys(protractor.Key.TAB).perform();
    //     common.retrieveCurrentSystemDate();
    //     common.verifyRecordedModifiedDate(costTypeTable.dateModified.last());
    // })

    // it("Verify that the user is able to access drop down by clicking on Cost type drop down", () => {
    //     costTypeTable.costTypeDropDown.last().click();
    //     expect(costTypeTable.costTypeDropDownList.last().isDisplayed()).toBeTruthy();
    // })

    // it("Verify that the user is able to close the drop down by clicking on the Cost type once again", () => {
    //     costTypeTable.costTypeDropDown.last().click();
    // })

    // it("Verify that the user is able to access drop down by hitting ENTER key when Cost type has focus", () => {
    //     browser.actions().sendKeys(protractor.Key.ENTER).perform();
    //     expect(costTypeTable.costTypeDropDownList.last().isDisplayed()).toBeTruthy();
    // })

    // it("Verify that the user is able to close the drop down by hitting ENTER key when Cost type has focus", () => {
    //     browser.actions().sendKeys(protractor.Key.ENTER).perform();
    // })

    // it("Verify that the user is able to access drop down by hitting SPACE key when Cost type has focus", () => {
    //     browser.actions().sendKeys(protractor.Key.SPACE).perform();
    //     expect(costTypeTable.costTypeDropDownList.last().isDisplayed()).toBeTruthy();
    // })

    // it("Verify that the user is able to close the drop down by hitting SPACE key when Cost type has focus", () => {
    //     browser.actions().sendKeys(protractor.Key.SPACE).perform();
    // })

    // it("Verify that the user is able to get rid of the Cost type drop down by clicking away from it", () => {
    //     costTypeTable.costTypeDropDown.last().click();
    //     expect(costTypeTable.costTypeDropDownList.last().isDisplayed()).toBeTruthy();
    //     systemLevelTables.costLibrariesPageHeader.click();
    // })

    // it("Verify the newly added row\'s cost type drop down menu item\'s content", () => {
    //     costTypeTable.verifyNewCostCategoryRowDropdownListItems();
    // })

    // it("Clicking on a newly added row\s dropdown list item, should populate the selected value in the appropriate cost type drop down.", () => {
    //     costTypeTable.ensureEachDropdownListItemInNewlyAddedRowIsClickable();
    // })

    // it("On hovering over each suggestion box in the newly added row\s dropdown should change colour.", () => {
    //     costTypeTable.verifyThatTheColourChangesOnHoveringOverEachSuggestionBoxInTheDropdown();
    // })

    // it("Ensure that the user is able to navigate through the drop down list items using keyboard arrow keys", () => {
    //     costTypeTable.verifyDropdownListNavigationUsingKeyboardKeys();
    // })

    // it("Verify that the user should be able to select the cost type dropdown list items by Keyboard Enter keys", () => {
    //     costTypeTable.costTypeDropDown.last().sendKeys(protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER)
    // })

    // it("Verify that the user should be able to select the cost type dropdown list items by Keyboard Space keys", () => {
    //     costTypeTable.costTypeDropDown.last().sendKeys(protractor.Key.SPACE, protractor.Key.ARROW_DOWN, protractor.Key.SPACE)
    // })

    // it('Verify that the cost category name does not accept duplications', () => {
    //     costTypeTable.addButton.click().then(() => {
    //         common.clearTextFieldAndInputText(costTypeTable.newCostCategoryName, MyGlobals.ccName);
    //         browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    //         common.borderbottomred(costTypeTable.newcostCategoryFieldError);
    //         common.retrieveErrorString(costTypeTable.newcostCategoryFieldError, jsonCostTypesTable.errorString.duplicationError);
    //     })
    // });

    // it('Verify that the user is able to delete a cost category which has an error message associated with it', () => {
    //     costTypeTable.moreButton.last().click();
    //     expect(costTypeTable.moreButtonDropDownList.last().isDisplayed()).toBeTruthy();
    //     costTypeTable.deleteOption.last().click();
    // })

    // it('Verify that the deleted cost category is not displayed in the cost type table', () => {
    //     costTypeTable.verifyDeletedCostCategoryIsNotDispalyedInCostTypeTable();
    // })

    // it('Make sure that the more button has only duplicate option when the cost category row count is less than 1', () => {
    //     costTypeTable.MakeSureMoreButtonHasOnlyDeleteOptionWhenRowCountIsOne();
    // })

    // it('Verify that the user is able to navigate through the drop-down list items using Tab key and delete a cost category using Enter key', () => {
    //     costTypeTable.addMultipleCostCategory()
    //     costTypeTable.deleteCostCategoryThroughKeyboardAction(protractor.Key.TAB, protractor.Key.ENTER);
    // })

    // it('Verify that the user is able to navigate through the drop-down list items using Tab key and delete a cost category using Space key', () => {
    //     costTypeTable.addMultipleCostCategory();
    //     costTypeTable.deleteCostCategoryThroughKeyboardAction(protractor.Key.TAB, protractor.Key.SPACE);
    // })

    // it('Verify that the user is able to navigate through the drop-down list items using arrow down key and delete a cost category using Enter key', () => {
    //     costTypeTable.addMultipleCostCategory();
    //     costTypeTable.deleteCostCategoryThroughKeyboardAction(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    // })

    // it('Verify that the user is able to navigate through the drop-down list items using arrow down key and delete a cost category using Space key', () => {
    //     costTypeTable.addMultipleCostCategory();
    //     costTypeTable.deleteCostCategoryThroughKeyboardAction(protractor.Key.ARROW_DOWN, protractor.Key.SPACE);
    // })

    // it('Verify that the user is able to delete a newly added cost category row without entering value in the mandatory field', () => {
    //     costTypeTable.addButton.click();
    //     costTypeTable.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
    // });

    // it("Make sure that the cost category row count is decreased by 1 after deleting a newly added cost category row", () => {
    //     costTypeTable.moreButton.last().click();
    //     costTypeTable.deleteOption.last().click().then(() => {
    //         costTypeTable.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
    //         expect(MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.costCategoryRowCountAfterAdditionDeletionDuplication - 1);
    //     })
    // })

    // it('User should be able to duplicate an already existing cost category', () => {
    //     costTypeTable.duplicateAnAlreadyExistingCostCategory(costTypeTable.moreButton.first(), costTypeTable.moreDropDownListItems.first());
    // })

    // it('Verify that the details of the duplicated cost category row', () => {
    //     costTypeTable.verifyTheDetailsOfDuplicatedCostCategory();
    // })

    // it('User should be able to duplicate the already duplicated cost category', () => {
    //     costTypeTable.duplicateAnAlreadyExistingCostCategory(costTypeTable.moreButton.get(1), costTypeTable.moreDropDownListItems.get(2));
    // })

    // it('Verify that the details of the duplicated cost category row', () => {
    //     costTypeTable.verifyTheDetailsOfDuplicatedCostCategory();
    // })
})