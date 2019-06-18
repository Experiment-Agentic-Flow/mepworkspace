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
const newItemCode = common.fnRandomChar();

describe("Verify Items & Assemblies page", () => {

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
    });

    it("User should be able to navigate to cost libraries landing page from dashboard page", () => {
        navigationHelper.navigateToCostLibrariesPage();
    });

    it("Create a library through the cost library creation wizards", () => {
        costLibraryCreationWizard.createNewCostLibraryWithDynamicCLName();
        browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.costLibrariesLink, jsonItemsPage.expectedText.pageBreadCrumb);
    });

    it('Verify the UX of Items & Assemblies table', () => {
        expect(itemsAssemblies.settingsIcon.isDisplayed()).toBeTruthy();
        expect(itemsAssemblies.gridIcon.isDisplayed()).toBeTruthy();
        expect(itemsAssemblies.filterIcon.isDisplayed()).toBeTruthy();
    });

    it('Add a new row by clicking on to add button', () => {
        itemsAssemblies.addButton.click();
    });

    it("Verify that the user is able to access more drop down by clicking on more Icon", () => {
        itemsAssemblies.moreButton.click();
        expect(itemsAssemblies.moreButtonDropDownList.isDisplayed()).toBeTruthy();
    });

    it('Make sure options in more icon in a newly added row, has only Delete option before adding item code ', () => {
        itemsAssemblies.moreButtonDropDownListItems.getText().then((item) => {
            expect(item).not.toContain(jsonItemsPage.dropDownListItems.leastRowmoreButtonDropDownListItems);
        })
    });

    it("Make sure that the item row count is not incremented by 1 when the user clicks on add item button again without saving the existing newly added item", () => {
        expect(MyGlobals.ItemRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.ItemRowCountBeforeAdditionDeletionDuplication);
    });

    it('Clicking again on more icon should collapse the dropdown list', () => {
        itemsAssemblies.moreButton.click();
    });

    it("Verify that the user is able to enter a valid text in the item code text field", () => {
        itemsAssemblies.itemCodeInputText.sendKeys(newItemCode);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        browser.sleep(3000);
        itemsAssemblies.itemCodeInputText.getText().then((itemCode) => {
            MyGlobals.newItemCode = itemCode
        })
    });

    it("Verify the more drop down menu item\'s content after saving the value of items code", () => {
        common.compareDropDownMenuItemsWithExpectedListItems(itemsAssemblies.moreButton, itemsAssemblies.moreButtonDropDownList, itemsAssemblies.moreButtonDropDownListItems, jsonItemsPage.dropDownListItems.moreButtonDropDownListItems)
    })

    it('Clicking again on more icon should collapse the dropdown list', () => {
        itemsAssemblies.moreButton.click();
    });

    it("Verify that the user is able to access more drop down by hitting ENTER key when More Icon has focus", () => {
        itemsAssemblies.moreButton.sendKeys(protractor.Key.ENTER);
        expect(itemsAssemblies.moreButtonDropDownList.isDisplayed()).toBeTruthy();
    });

    it("Verify that the user is able to close the more drop down by hitting ENTER key when More Icon has focus", () => {
        itemsAssemblies.moreButton.sendKeys(protractor.Key.ENTER);
    });

    it("On hovering over each suggestion box in the more icon dropdown should change colour.", () => {
        common.mouseMove(itemsAssemblies.duplicateOption);
        common.retrieveColor(itemsAssemblies.duplicateOption, "background-color", jsonItemsPage.colorCodeRgb.listItemColorOnHover, jsonItemsPage.colorCodeRgba.listItemColorOnHover);
        common.mouseMove(itemsAssemblies.deleteOption);
        common.retrieveColor(itemsAssemblies.deleteOption, "background-color", jsonItemsPage.colorCodeRgb.listItemColorOnHover, jsonItemsPage.colorCodeRgba.listItemColorOnHover);
    });

    it("Ensure that the user is able to navigate through the drop down list items using keyboard arrow keys", () => {
        common.accessingDropDownListItemsUsingArrowKeys(itemsAssemblies.moreButton.first(), itemsAssemblies.moreButtonDropDownListItems);
    })

    it("Verify that the user is able to access more drop down by hitting SPACE key when More Icon has focus", () => {
        itemsAssemblies.moreButton.sendKeys(protractor.Key.SPACE);
        expect(itemsAssemblies.moreButtonDropDownList.isDisplayed()).toBeTruthy();
    });

    it("Verify that the user is able to close the more drop down by hitting SPACE key when More Icon has focus", () => {
        itemsAssemblies.moreButton.sendKeys(protractor.Key.SPACE);
    });

    it("Verify that the user is able to access more drop down by hitting Arrow Down key when More Icon has focus", () => {
        itemsAssemblies.moreButton.sendKeys(protractor.Key.ARROW_DOWN);
        expect(itemsAssemblies.moreButtonDropDownList.isDisplayed()).toBeTruthy();
    });

    it("Verify that the user is able to close the more drop down by hitting SPACE key when More Icon has focus", () => {
        itemsAssemblies.moreButton.sendKeys(protractor.Key.SPACE);
    });

    it("Verify that the user is able to get rid of the More drop down by clicking away from it", () => {
        itemsAssemblies.moreButton.click();
        expect(itemsAssemblies.moreButtonDropDownList.isDisplayed()).toBeTruthy();
        itemsAssemblies.itemsTableColumn.click();
    });

    it('Verify that each cost category row has more icon', () => {
        itemsAssemblies.moreButton.each((item) => {
            common.mouseMove(item);
            expect(item.isDisplayed()).toBeTruthy();
        })
    });

    it('Verify that the user is able to delete a newly added item row', () => {
        itemsAssemblies.retrieveItemRowCountBeforeAdditionDeletionDuplication();
        common.clickOnElement(itemsAssemblies.moreButton);
        common.clickOnElement(itemsAssemblies.deleteOption);
        // itemsAssemblies.retrieveItemRowCountAfterAdditionDeletionDuplication();
    });

    it("Verify that the item's row count is decreased by one after deleting", () => {
        itemsAssemblies.retrieveItemRowCountAfterAdditionDeletionDuplication();
        expect(MyGlobals.ItemRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.ItemRowCountBeforeAdditionDeletionDuplication - 1);
    });

    it('Upon deleting the item row, Snackbar should be displayed stating "Item successfully deleted"', () => {
        expect(itemsAssemblies.itemsPageSnackbar.isDisplayed).toBeTruthy();
    });

    it('Verify that the deleted item row gets displayed once the user selects undo from the snackbar', () => {
        itemsAssemblies.verifyUndoDelete();
    });

    // it('Make sure that the more button has only duplicate option when the items row count is less than 1', () => {
    //     itemsAssemblies.MakeSureMoreButtonHasOnlyDuplicateOptionWhenRowCountIsOne();
    // });
})
