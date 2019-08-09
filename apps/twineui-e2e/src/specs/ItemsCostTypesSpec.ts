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

const jsonItemsPage = require('../testData/itemsAssembliesData.json')
const jsonCommon = require('../testData/commonData.json')
const jsonCostLibraryCreationWizard = require('../testData/costLibraryCreationWizardData.json')
const newItemCode = common.fnRandomChar();



describe("Items page - Cost Center Chips and Cost Type Tab", () => {

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
    });

    it("User should be able to navigate to cost libraries landing page from dashboard page", () => {
        navigationHelper.navigateToCostLibrariesPage();
    });

    it("Create a new library by adding a cost center through the cost library creation wizards", () => {
        costLibraryCreationWizard.createNewCostLibraryWithCostCenters();
    });

    it("Verify the presence of cost library breadcrumb in the layout", () => {
        expect(itemsAssemblies.costLibrariesBreadcrumb.isDisplayed()).toBeTruthy();
    });

    it("Verify whether cost center displayed in items page match with the one the user added during creation", () => {
       itemsAssemblies.retrieveExactString(itemsAssemblies.costCenterChips.get(0), jsonCostLibraryCreationWizard.textInput.ccValidInput1);
    });

    it('Verify the presence of add icon in cost centers section', () => {
        expect(itemsAssemblies.costCenterAddIcon.isDisplayed()).toBeTruthy();
    });

    it('Make sure that clicking on the cost center chip changes color to display its default state', () => {
        common.retrieveColor(itemsAssemblies.costCenterChips.get(0), "background-color", jsonCostLibraryCreationWizard.colorCodeRgb.selectedChipBgColor, jsonCostLibraryCreationWizard.colorCodeRgba.selectedChipBgColor);
        itemsAssemblies.costCenterChips.get(0).click();
        common.retrieveColor(itemsAssemblies.costCenterChips.get(0), "background-color", jsonCostLibraryCreationWizard.colorCodeRgb.deselectedChipBgColor, jsonCostLibraryCreationWizard.colorCodeRgba.deselectedChipBgColor);
    });

    it('Make sure that clicking on the unselected cost center chip changes into lightened background color to display its filtered state along with a checkmark', () => {
        itemsAssemblies.costCenterChips.get(0).click();
        common.retrieveColor(itemsAssemblies.costCenterChips.get(0), "background-color", jsonCostLibraryCreationWizard.colorCodeRgb.selectedChipOnHoverColor, jsonCostLibraryCreationWizard.colorCodeRgba.selectedChipOnHoverColor);
        expect(itemsAssemblies.costCenterChipIcon.get(0).isDisplayed()).toBeTruthy();
    });

    it('Upon hovering over cost center chip should display tooltip', () => {
        common.mouseMove(itemsAssemblies.costCenterChips.get(0));
        expect(itemsAssemblies.costCenterChips.get(0).getAttribute("title")).toBe(jsonItemsPage.tooltip.ccValidInput1);
    });

    it('User should be able to see a textbox with focus upon clicking "+ Add cost center" icon', () => {
        itemsAssemblies.costCenterAddIcon.click();
        expect(itemsAssemblies.costCenterTextBox.isDisplayed()).toBeTruthy();
    });

    it('User should be able to see a textbox with focus upon hitting ENTER key over "+ Add cost center" icon', () => {
        itemsAssemblies.costCenterAddIcon.sendKeys(protractor.Key.ENTER);
        expect(itemsAssemblies.costCenterTextBox.isDisplayed()).toBeTruthy();
    });

    it('User should be able to see a textbox with focus upon hitting SPACE key over "+ Add cost center" icon', () => {
        itemsAssemblies.costCenterAddIcon.sendKeys(protractor.Key.SPACE);
        expect(itemsAssemblies.costCenterTextBox.isDisplayed()).toBeTruthy();
    });

    it('User should be able to add a new cost center by hitting ENTER after he/she completes typing text', () => {
        itemsAssemblies.costCenterTextBox.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput2);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        browserWaitHelper.waitForElement(itemsAssemblies.costCenterChips.get(1));
        expect(itemsAssemblies.costCenterChips.get(1).getText()).toBe(jsonCostLibraryCreationWizard.textInput.ccValidInput2);
    });

    it("Verify that the default colour of a newly added chip is grey in color", () => {
        common.retrieveColor(itemsAssemblies.costCenterChips.get(1), "background-color", jsonCostLibraryCreationWizard.colorCodeRgb.deselectedChipBgColor, jsonCostLibraryCreationWizard.colorCodeRgba.deselectedChipBgColor);
    });

    it('User should be able to add a new cost center by hitting TAB after he/she completes typing text', () => {
        itemsAssemblies.costCenterAddIcon.click();
        expect(itemsAssemblies.costCenterTextBox.isDisplayed()).toBeTruthy();
        itemsAssemblies.costCenterTextBox.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput3);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        browserWaitHelper.waitForElement(itemsAssemblies.costCenterChips.get(2));
        expect(itemsAssemblies.costCenterChips.get(2).getText()).toBe(jsonCostLibraryCreationWizard.textInput.ccValidInput3);
    });

    it("On hitting tab over a selected chip, should lighten the background colour of the chip", () => {
        itemsAssemblies.costCenterChips.get(1).click();
        itemsAssemblies.costCenterChips.get(0).sendKeys(protractor.Key.TAB);
        common.retrieveColor(itemsAssemblies.costCenterChips.get(1), "background-color", jsonCostLibraryCreationWizard.colorCodeRgb.selectedChipOnHoverColor, jsonCostLibraryCreationWizard.colorCodeRgba.selectedChipOnHoverColor);
    });

    it('User should be able to add a new cost center by clicking elsewhere from the textbox after he/she completes typing text', () => {
        itemsAssemblies.costCenterAddIcon.click();
        expect(itemsAssemblies.costCenterTextBox.isDisplayed()).toBeTruthy();
        itemsAssemblies.costCenterTextBox.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput4);
        itemsAssemblies.tableCostCategoryColumn.click();
        browserWaitHelper.waitForElement(itemsAssemblies.costCenterChips.get(3));
        expect(itemsAssemblies.costCenterChips.get(3).getText()).toBe(jsonCostLibraryCreationWizard.textInput.ccValidInput4);
    });

    it('Make sure on hovering over unselected cost center chip, it displays focus using the blue outline', () => {
        common.mouseMove(itemsAssemblies.costCenterChips.get(2));
        common.retrieveColor(itemsAssemblies.costCenterChips.get(2), "background-color", jsonCostLibraryCreationWizard.colorCodeRgb.deselectedChipBgColor, jsonCostLibraryCreationWizard.colorCodeRgba.deselectedChipBgColor);
        common.retrieveColor(itemsAssemblies.costCenterChips.get(2), "border", jsonCostLibraryCreationWizard.colorCodeRgb.deselectedChipOnHoverColor, jsonCostLibraryCreationWizard.colorCodeRgba.deselectedChipOnHoverColor);
    });

    it("On hitting tab over an unselected chip, should display blue outline", () => {
        itemsAssemblies.costCenterChips.get(2).sendKeys(protractor.Key.TAB);
        common.retrieveColor(itemsAssemblies.costCenterChips.get(3), "border", jsonCostLibraryCreationWizard.colorCodeRgb.deselectedChipOnHoverColor, jsonCostLibraryCreationWizard.colorCodeRgba.deselectedChipOnHoverColor);
    });

    it('Cost center chip field should accept only upto 30 characters', () => {
        itemsAssemblies.costCenterAddIcon.click();
        itemsAssemblies.costCenterTextBox.sendKeys(jsonCommon.textBoxInput.input30Characters);
        common.borderBottomBlue(itemsAssemblies.borderBottomCCChip);
    });

    // it("As soon as the user enters 31st character, maxlength error message has to be displayed", () => {
    //     itemsAssemblies.costCenterTextBox.sendKeys(jsonCommon.textBoxInput.singleChar);
    //     common.borderBottomRed(itemsAssemblies.borderBottomCCChip);
    //     common.retrieveErrorString(itemsAssemblies.costCenterErrorMsg, jsonCostLibraryCreationWizard.errorString.maxLength);
    // });

    // it("User should not be able to add a cost center chip with lengthy name which has more than 30 characters", () => {
    //     browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    //     itemsAssemblies.ensureCCChipFieldAllowsOnly30Characters(jsonCommon.textBoxInput.input31Characters);
    // });

    // it("Ensure cost center chip field does not allow duplicate values", () => {
    //     common.clearTextUsingBackspace(itemsAssemblies.costCenterTextBox, 31);
    //     costLibraryCreationWizard.ensureCCFieldDoesNotAllowDuplicateValues(itemsAssemblies.costCenterTextBox, jsonCostLibraryCreationWizard.textInput.ccValidInput4, itemsAssemblies.borderBottomCCChip, itemsAssemblies.costCenterErrorMsg);
    //     common.retrieveErrorString(itemsAssemblies.costCenterErrorMsg, jsonCostLibraryCreationWizard.errorString.duplicationErrorCC);
    // });

    // it("Verify that the duplication error message disappears after clearing the duplicate cost center", () => {
    //     common.clearTextUsingBackspace(itemsAssemblies.costCenterTextBox, 8);
    //     common.borderBottomBlue(itemsAssemblies.borderBottomCCChip);
    // });

    // it("Make sure that the cost center chip field is case insensitive", () => {
    //     costLibraryCreationWizard.ensureCCFieldDoesNotAllowDuplicateValues(itemsAssemblies.costCenterTextBox, jsonCostLibraryCreationWizard.textInput.caseSensitiveInput, itemsAssemblies.borderBottomCCChip, itemsAssemblies.costCenterErrorMsg);
    // });

    it("Make sure that the duplication error message disappears after clearing the duplicate cost center", () => {
        common.clearTextUsingBackspace(itemsAssemblies.costCenterTextBox, 5);
        common.borderBottomBlue(itemsAssemblies.borderBottomCCChip);
    });

    it("Make sure that the cost center chip field accepts alphanumeric characters", () => {
        itemsAssemblies.costCenterTextBox.sendKeys(jsonCommon.textBoxInput.inputAlphanumeric);
        common.borderBottomBlue(itemsAssemblies.borderBottomCCChip);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    });


    //------------------------------------------------------- COST TYPE CHECKBOXES ------------------------------------------------------------------------//


    it("Verify that the user is able to add new item row by clicking on the add item button", () => {
        itemsAssemblies.addButton.click().then(() => {
            itemsAssemblies.retrieveItemRowCountAfterAdditionDeletionDuplication();
        })
    });

    it("Make sure that the item code field has default cursor focus", () => {
        common.borderBottomBlue(itemsAssemblies.itemCodeBorderBottom);
    });

    it("Make sure the row is in expanded state with black border bottom in the cost type tab indicating it is in selected state", () => {
        expect(itemsAssemblies.itemRowExpandIcon.get(0).isDisplayed()).toBeTruthy();
        common.retrieveColor(itemsAssemblies.costTypeTab.get(0), "border-bottom", jsonItemsPage.colorCodeRgb.itemsTabBorderBottomColor, jsonCostLibraryCreationWizard.colorCodeRgba.itemsTabBorderBottomColor);
    });

    it("By default cost field placeholders should be displayed in the cost type tab indicating there are no default cost fields", () => {
        common.mouseMove(itemsAssemblies.costFieldPlaceholder2);
        expect(itemsAssemblies.costFieldPlaceholder1.getText()).toBe(jsonItemsPage.expectedText.costFieldPlaceholder1);
        expect(itemsAssemblies.costFieldPlaceholder2.getText()).toBe(jsonItemsPage.expectedText.costFieldPlaceholder2);
    });

    it("Verify that the user is able to enter a valid text in the item code text field and save the row by clicking outside", () => {
        itemsAssemblies.itemCodeInputText.get(0).sendKeys(newItemCode).then(() => {
            itemsAssemblies.itemCodeInputText.get(0).getText().then((itemCode) => {
                MyGlobals.newItemCode = itemCode
            })
        })
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB)
        browser.sleep(3000);
    });

    it("Cost type tab should update when the user selects a cost category from the dropdown list", () => {
        itemsAssemblies.verifyTheUpdationOfCostTypeTab(itemsAssemblies.costCategoryDropdown, itemsAssemblies.cCDropdownListItem3, itemsAssemblies.costTypeRowLabel.get(0));
    });

    it("Cost type tab should update when the user adds a new cost center", () => {
        itemsAssemblies.costCenterAddIcon.click();
        itemsAssemblies.costCenterTextBox.sendKeys(jsonCostLibraryCreationWizard.textInput.ccValidInput5);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        browser.sleep(3000);
        itemsAssemblies.costCenterChips.get(4).click();
        itemsAssemblies.costTabLayout.click();
        common.mouseMove(itemsAssemblies.costTypeRowLabel.get(2));
        itemsAssemblies.retrievePartialString(itemsAssemblies.costTypeRowLabel.get(2), itemsAssemblies.costCenterChips.get(4));
    });

    it("Unselected cost center chips should not be displayed in the cost tab", () => {
        itemsAssemblies.costCenterChips.get(1).click();
        common.retrieveColor(itemsAssemblies.costCenterChips.get(1), "background-color", jsonCostLibraryCreationWizard.colorCodeRgb.deselectedChipBgColor, jsonCostLibraryCreationWizard.colorCodeRgba.deselectedChipBgColor);
        expect(itemsAssemblies.costTypeRowLabel.get(1).getText()).not.toContain(itemsAssemblies.costCenterChips.get(1).getText());
    });

    it("Cost type tab should update when the user selects multiple cost categories from the dropdown list", () => {
        itemsAssemblies.verifyTheUpdationOfCostTypeTab(itemsAssemblies.costCategoryDropdown, itemsAssemblies.cCDropdownListItem2, itemsAssemblies.costTypeRowLabel.get(0));
        itemsAssemblies.verifyTheUpdationOfCostTypeTab(itemsAssemblies.costCategoryDropdown, itemsAssemblies.cCDropdownListItem1, itemsAssemblies.costTypeRowLabel.get(0));
    });

    it('Verify that scroll bar appears when the user hovers on cost type tab when UI exceeds layout ', () => {
        common.mouseMove(itemsAssemblies.costTabLayout);
        expect(itemsAssemblies.costTabLayout.getCssValue("overflow")).toBe(jsonItemsPage.expectedText.onHoverScrollBar);
    });
});
