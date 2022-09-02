import { NavigationHelper } from "../utils/navigationHelper.util";
import { Common } from "../utils/common.util";
import { CostLibraryCreationWizard } from "../pageObjects/costLibraryCreationWizard";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { browser } from "protractor";
import { LoginPage } from "../pageObjects/loginPage";
import { MyGlobals } from '../../globals';
import { ItemsAssemblies } from "../pageObjects/itemsAssembliesPage";
import { protractor } from "protractor/built/ptor";

const navigationHelper = new NavigationHelper();
const browserWaitHelper = new BrowserWaitHelper();
const common = new Common();
const params = browser.params;
const loginPage = new LoginPage();
const costLibraryCreationWizard = new CostLibraryCreationWizard();
const itemsAssemblies = new ItemsAssemblies();
const newItemCode = common.fnRandomChar();

const jsonItemsPage = require('../testData/itemsAssembliesData.json')
const jsonCommon = require('../testData/commonData.json')
const jsonCostLibraryCreationWizard = require('../testData/costLibraryCreationWizardData.json')

describe("Items page - Cost Center Chips and Cost Type Tab", () => {

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
    });

    it("User should be able to navigate to cost libraries landing page from dashboard page", () => {
        navigationHelper.navigateToCostLibrariesPage();
    });

    it("Create a new library by adding a cost center and WBS through the cost library creation wizards", () => {
        costLibraryCreationWizard.createNewCostLibraryWithWBSandCCChips();
    });

    it("Verify the presence of cost library breadcrumb in the layout", () => {
        expect(itemsAssemblies.costLibrariesBreadcrumb.isDisplayed()).toBeTruthy();
    });

    it("Verify whether cost center displayed in items page match with the one the user added during creation", () => {
        expect(itemsAssemblies.costCenterChips.first().getAttribute("title")).toBe(jsonCostLibraryCreationWizard.textInput.ccValidInput1);
    });

    it('Verify the presence of add icon in cost centers section', () => {
        expect(itemsAssemblies.costCenterAddIcon.isDisplayed()).toBeTruthy();
    });

    it('Upon hovering over cost center chip should display tooltip', () => {
        common.mouseMove(itemsAssemblies.costCenterChips.get(0));
        expect(itemsAssemblies.costCenterChips.get(0).getAttribute("title")).toBe(jsonCostLibraryCreationWizard.textInput.ccValidInput1);
    });

    it('Verify that Add cost center button has on-hover state ', () => {
        common.mouseMove(itemsAssemblies.costCenterAddIcon);
        common.retrieveColor(itemsAssemblies.costCenterAddIcon, "background-color", jsonItemsPage.colorCodeRgb.listItemColorOnHover, jsonItemsPage.colorCodeRgba.listItemColorOnHover);
    });

    it("User should not be able to add new new cost center when there is an error message in cost center text field", () => {
        itemsAssemblies.verifyNewccChipCannotBeAddedWhenThereIsErrorMessageInChipTextField();
    });

    it("User should not be able to add blank cost center", () => {
        itemsAssemblies.costCenterTextBox.click();
        common.clearTextFieldAndInputText(itemsAssemblies.costCenterTextBox, "  ");
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        expect(MyGlobals.costCenterChipCountAfterAdditionDeletion).toEqual(MyGlobals.costCenterChipCountAfterAdditionDeletion);
    });

    it("User should be allowed to access other components in the page when there is an error message in cost center field", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.TAB, protractor.Key.TAB);
    });


    // // User should not be allowed to collapse cost centers when there is an error message in any one of the cost centers         ((((BUG))))

    it('User should be able to see a textbox with cursor focus upon clicking "+ Add cost center" icon', () => {
        itemsAssemblies.costCenterAddIcon.click();
        expect(itemsAssemblies.costCenterTextBox.isDisplayed()).toBeTruthy();
        common.borderBottomBlue(itemsAssemblies.costCenterTextBox);
    });

    it('User should be able to see a textbox with cursor focus upon hitting ENTER key over "+ Add cost center" icon', () => {
        itemsAssemblies.costCenterAddIcon.sendKeys(protractor.Key.ENTER);
        expect(itemsAssemblies.costCenterTextBox.isDisplayed()).toBeTruthy();
        common.borderBottomBlue(itemsAssemblies.costCenterTextBox);
    });

    it('User should be able to see a textbox with cursor focus upon hitting SPACE key over "+ Add cost center" icon', () => {
        itemsAssemblies.costCenterAddIcon.sendKeys(protractor.Key.SPACE);
        expect(itemsAssemblies.costCenterTextBox.isDisplayed()).toBeTruthy();
        common.borderBottomBlue(itemsAssemblies.costCenterTextBox);
    });

    it('User should be able to add a new cost center by hitting ENTER after he/she completes typing text', () => {
        browser.driver.switchTo().activeElement().sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput2, protractor.Key.ENTER);
        browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.costCenterChips.get(1), jsonCostLibraryCreationWizard.textInput.ccValidInput2);
    });

    it("Verify that the default colour of a newly added chip is grey in color", () => {
        common.retrieveColor(itemsAssemblies.costCenterChips.get(1), "background-color", jsonCostLibraryCreationWizard.colorCodeRgb.deselectedChipBgColor, jsonCostLibraryCreationWizard.colorCodeRgba.deselectedChipBgColor);
    });

    it('Make sure that clicking on the deselected cost center chip changes to display its selected state along with a checkmark', () => {
        itemsAssemblies.retrieveCostCenterChipCountAfterAdditionDeletion();
        itemsAssemblies.costCenterChips.get(1).click();
        common.retrieveColor(itemsAssemblies.costCenterChips.get(1), "background-color", jsonCostLibraryCreationWizard.colorCodeRgb.selectedChipOnHoverColor, jsonCostLibraryCreationWizard.colorCodeRgba.selectedChipOnHoverColor);
        expect(itemsAssemblies.costCenterChipIcon.get(1).isDisplayed()).toBeTruthy();
    });

    it('User should be able to add a new cost center by hitting TAB after he/she completes typing text', () => {
        itemsAssemblies.costCenterAddIcon.click();
        itemsAssemblies.costCenterTextBox.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput3);
        itemsAssemblies.costCenterTextBox.sendKeys(protractor.Key.TAB);
        browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.costCenterChips.get(2), jsonCostLibraryCreationWizard.textInput.ccValidInput3);
    });

    it("Cost center chip should have On-Hover/Focused state", () => {
        itemsAssemblies.costCenterChips.get(1).click();
        itemsAssemblies.costCenterChips.get(0).sendKeys(protractor.Key.TAB);
        common.retrieveColor(itemsAssemblies.costCenterChips.get(1), "background-color", jsonCostLibraryCreationWizard.colorCodeRgb.selectedChipOnHoverColor, jsonCostLibraryCreationWizard.colorCodeRgba.selectedChipOnHoverColor);
    });

    it('User should be able to add a new cost center by clicking away from the textbox after he/she completes typing text', () => {
        itemsAssemblies.costCenterAddIcon.click();
        itemsAssemblies.costCenterTextBox.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput4);
        itemsAssemblies.tableCostCategoryColumn.click();
        browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.costCenterChips.get(3), jsonCostLibraryCreationWizard.textInput.ccValidInput4);
    });

    it('Make sure that the deselected chip has On-hover state', () => {
        common.mouseMove(itemsAssemblies.costCenterChips.get(2));
        common.retrieveColor(itemsAssemblies.costCenterChips.get(2), "background-color", jsonCostLibraryCreationWizard.colorCodeRgb.deselectedChipBgColor, jsonCostLibraryCreationWizard.colorCodeRgba.deselectedChipBgColor);
        common.retrieveColor(itemsAssemblies.costCenterChips.get(2), "border", jsonCostLibraryCreationWizard.colorCodeRgb.deselectedChipOnHoverColor, jsonCostLibraryCreationWizard.colorCodeRgba.deselectedChipOnHoverColor);
    });

    it("Make sure that the deselected chip has focused state upon hitting tab key", () => {
        itemsAssemblies.costCenterChips.get(2).sendKeys(protractor.Key.TAB);
        common.retrieveColor(itemsAssemblies.costCenterChips.get(3), "border", jsonCostLibraryCreationWizard.colorCodeRgb.deselectedChipOnHoverColor, jsonCostLibraryCreationWizard.colorCodeRgba.deselectedChipOnHoverColor);
    });

    it('Cost center chip field should accept only upto 30 characters', () => {
        itemsAssemblies.costCenterAddIcon.click();
        itemsAssemblies.costCenterTextBox.sendKeys(jsonCommon.textBoxInput.input30Characters);
        common.borderBottomBlue(itemsAssemblies.borderBottomCCChip);
    });

    it("As soon as the user enters 31st character, maxlength error message has to be displayed", () => {
        itemsAssemblies.costCenterTextBox.sendKeys(jsonCommon.textBoxInput.singleChar);
        common.borderBottomRed(itemsAssemblies.borderBottomCCChip);
        browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.costCenterErrorMsg, jsonCostLibraryCreationWizard.errorString.maxLength);
    });

    it("User should not be able to add a cost center chip with lengthy name which has more than 30 characters", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        itemsAssemblies.ensureCCChipFieldAllowsOnly30Characters(jsonCommon.textBoxInput.input31Characters);
    });

    it("Ensure cost center chip field does not allow duplicate values", () => {
        common.clearTextUsingBackspace(itemsAssemblies.costCenterTextBox, 31);
        itemsAssemblies.ensureCCFieldDoesNotAllowDuplicateValues(itemsAssemblies.costCenterTextBox, jsonCostLibraryCreationWizard.textInput.ccValidInput4);
    });

    it("Verify that the duplication error message disappears after clearing the duplicate cost center", () => {
        common.clearTextUsingBackspace(itemsAssemblies.costCenterTextBox, 8);
        common.borderBottomBlue(itemsAssemblies.borderBottomCCChip);
    });

    it("Make sure that the cost center chip field is case insensitive", () => {
        itemsAssemblies.ensureCCFieldDoesNotAllowDuplicateValues(itemsAssemblies.costCenterTextBox, jsonCostLibraryCreationWizard.textInput.caseSensitiveInput);
    });

    it("Make sure that the duplication error message disappears after clearing the duplicate cost center", () => {
        common.clearTextUsingBackspace(itemsAssemblies.costCenterTextBox, 6);
        common.borderBottomBlue(itemsAssemblies.borderBottomCCChip);
    });

    it("Make sure that the cost center chip field accepts alphanumeric characters", () => {
        itemsAssemblies.costCenterTextBox.sendKeys(jsonCommon.textBoxInput.inputAlphanumeric);
        common.borderBottomBlue(itemsAssemblies.borderBottomCCChip);
    });

    it("Make sure that the cost center chip field accepts special characters", () => {
        common.clearTextUsingBackspace(itemsAssemblies.costCenterTextBox, 30);
        itemsAssemblies.costCenterTextBox.sendKeys(jsonCommon.textBoxInput.specialCharacters).then(() => {
            common.borderBottomBlue(itemsAssemblies.borderBottomCCChip);
        })
        common.clearTextUsingBackspace(itemsAssemblies.costCenterTextBox, 30);
        itemsAssemblies.costCenterTextBox.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput6);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    });

    it("Verify that the user is able to add new item row by clicking on the add item button", () => {
        itemsAssemblies.addButton.click().then(() => {
            itemsAssemblies.retrieveItemRowCountAfterAdditionDeletionDuplication();
        })
    });

    it("Make sure that the item code field has default cursor focus", () => {
        common.borderBottomBlue(itemsAssemblies.itemCodeBorderBottom);
    });

    it("By default cost types tab should be in selected state", () => {
        expect(itemsAssemblies.itemRowExpandIcon.get(0).isDisplayed()).toBeTruthy();
        common.retrieveColor(itemsAssemblies.costTypeTab, "border-bottom", jsonItemsPage.colorCodeRgb.itemsTabBorderBottomColor, jsonCostLibraryCreationWizard.colorCodeRgba.itemsTabBorderBottomColor);
    });

    it("By default cost field placeholders should be displayed in the cost type tab indicating there are no default cost fields", () => {
        common.mouseMove(itemsAssemblies.costFieldPlaceholder2);
        expect(itemsAssemblies.costFieldPlaceholder1.getText()).toBe(jsonItemsPage.expectedText.costFieldPlaceholder1Unassigned);
        expect(itemsAssemblies.costFieldPlaceholder2.getText()).toBe(jsonItemsPage.expectedText.costFieldPlaceholder2Unassigned);
    });

    it("Verify that the user is able to enter a valid text in the item code text field and save the row by clicking outside", () => {
        itemsAssemblies.itemCodeInputText.get(0).sendKeys(newItemCode).then(() => {
            itemsAssemblies.itemCodeInputText.get(0).getText().then((itemCode) => {
                MyGlobals.newItemCode = itemCode
            })
        })
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        browser.sleep(3000);
    });

    it("User should be able to select a cost category from the dropdown list", () => {
        itemsAssemblies.costCategoryDropdown.get(0).click().then(() => {
            itemsAssemblies.cCDropdownListItem.first().click();
        })
    });

    it("Verify the cost field placeholders when there are no cost centers selected", () => {
        itemsAssemblies.verifyCostFieldPlaceholdersWhenThereAreUnassignedCostCenters();
    });

    it("Verify whether cost type tab gets updated with the cost category/cost center combination", () => {
        itemsAssemblies.verifyUpdationOfCostTypeTabWithCostCentersAndCostCategoryCombination();
    });

    it("Cost type tab should update when the user adds a new cost center", () => {
        itemsAssemblies.costCenterAddIcon.click();
        itemsAssemblies.costCenterTextBox.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput5);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        browser.sleep(3000);
        itemsAssemblies.costTabLayout.click();
        common.mouseMove(itemsAssemblies.costTypeRowLabel.get(5));
        expect(itemsAssemblies.costTypeRowLabel.get(5).getText()).toContain(jsonCostLibraryCreationWizard.textInput.ccValidInput5);
    });

    it("Unselected cost center chips should not be displayed in the cost tab", () => {
        common.mouseMove(itemsAssemblies.costCenterChips.get(0));
        itemsAssemblies.costCenterChips.get(0).click();
        common.retrieveColor(itemsAssemblies.costCenterChips.get(0), "background-color", jsonCostLibraryCreationWizard.colorCodeRgb.deselectedChipBgColor, jsonCostLibraryCreationWizard.colorCodeRgba.deselectedChipBgColor);
        expect(itemsAssemblies.costTypeRowLabel.get(1).getText()).not.toContain(itemsAssemblies.costCenterChips.get(1).getText());
    });

    it("Cost type tab should update when the user selects multiple cost categories from the dropdown list", () => {
        itemsAssemblies.verifyUpdationOfCostCategoryInItemRow();
    });

    it('Verify that scroll bar appears when the user hovers on cost type tab when UI exceeds layout ', () => {
        expect(itemsAssemblies.costTabLayout.getCssValue("overflow")).toBe(jsonItemsPage.expectedText.onHoverScrollBar);
    });
});
