import { NavigationHelper } from "../utils/navigationHelper.util";
import { Common } from "../utils/common.util";
import { CostLibraryCreationWizard } from "../pageObjects/costLibraryCreationWizard";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { browser } from "protractor";
import { LoginPage } from "../pageObjects/loginPage";
import { MyGlobals } from '../../globals';
import { ItemsAssemblies } from "../pageObjects/itemsAssembliesPage";
import { protractor } from "protractor/built/ptor";
import { Libraries } from "../pageObjects/librariesPage";


const navigationHelper = new NavigationHelper();
const browserWaitHelper = new BrowserWaitHelper();
const common = new Common();
const params = browser.params;
const loginPage = new LoginPage();
const costLibraryCreationWizard = new CostLibraryCreationWizard();
const itemsAssemblies = new ItemsAssemblies();
const libraries = new Libraries();

const jsonCostLibraryCreationWizard = require('../testData/costLibraryCreationWizardData.json');
const jsonItemsPage = require('../testData/itemsAssembliesData.json');
const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json');
const newItemCode = common.fnRandomChar();

describe("Verify Items & Assemblies page", () => {

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
    });

    it("User should be able to navigate to cost libraries landing page from dashboard page", () => {
        navigationHelper.navigateToCostLibrariesPage();
    });

    it("Create a cost library through the cost library creation wizards", () => {
        costLibraryCreationWizard.createNewCostLibraryWithDynamicCLName();
        browserWaitHelper.waitForTextToBePresentInElement(itemsAssemblies.costLibrariesBreadcrumb, jsonItemsPage.breadcrumb.costLibrary);
    });

    it("Verify the presence of page header", () => {
        expect(itemsAssemblies.costLibraryPageHeader.getText()).toBe(jsonCostLibrarySectionData.headers.pageHeader);
    })

    it("Verify the name of the cost library that the user is currently in", () => {
        expect(itemsAssemblies.costLibraryName.getText()).toBe(MyGlobals.costLibrariesList[0]);
    })

    it("Verify the presence of gear, grid/form view and filter icons", () => {
        itemsAssemblies.verifyThePresenceOfGearTileViewFilterIcons();
    })

    it("Verify that the tooltip is displayed upon hovering over an icon", () => {
        itemsAssemblies.verifyThePresenceOfTooltipOnHover();
    })

    it("Verify that the settings panel is displayed upon clicking on the gear icon", () => {
        common.mouseMove(itemsAssemblies.gearIcon);
        itemsAssemblies.gearIcon.click();
        expect(itemsAssemblies.settingsPanel.isDisplayed()).toBeTruthy();
    })

    it("Verify that the settings panel is closed upon clicking on the close icon", () => {
        common.mouseMove(itemsAssemblies.settingsPanelClose);
        itemsAssemblies.settingsPanelClose.click();
        browserWaitHelper.waitForInvisibilityOfElement(itemsAssemblies.settingsPanel);
    })

    it("Verify that the tooltip is displayed upon hovering over the close icon in the settings panel", () => {
        common.retrieveElementAttributeValueAndCompareItWithExpected(itemsAssemblies.toolTipSettingsPanelCloseIcon, 'title', jsonItemsPage.tooltip.settingsPanelCloseIcon);
    })

    it("Verify that the user is able to add new item row by clicking on the add item button", () => {
        itemsAssemblies.addButton.click().then(() => {
            itemsAssemblies.retrieveItemRowCountAfterAdditionDeletionDuplication();
        })
    })

    it("Make sure that the item row count is incremented by one", () => {
        expect(MyGlobals.ItemRowCountAfterAdditionDeletionDuplication).toBe(1);
    })

    it("Make sure that the item code field has default cursor focus", () => {
        common.borderbottomblue(itemsAssemblies.itemCodeBorderBottom);
    })

    it("User should not be able to add a new item row again without saving the existing newly added item", () => {
        itemsAssemblies.addButton.click().then(() => {
            itemsAssemblies.retrieveItemRowCountAfterAdditionDeletionDuplication();
        })
    });

    it("Make sure that the item row count is not incremented by 1 when the user clicks on add item button again without saving the existing newly added item", () => {
        expect(MyGlobals.ItemRowCountAfterAdditionDeletionDuplication).toEqual(1);
    });

    it("Verify that the user is able to access more drop down by clicking on more Icon", () => {
        itemsAssemblies.moreButton.click();
        expect(itemsAssemblies.moreButtonDropDownList.isDisplayed()).toBeTruthy();
    });

    it('Make sure that the more options has only Delete before adding item code ', () => {
        itemsAssemblies.moreButtonDropDownListItems.getText().then((item) => {
            expect(item).not.toContain(jsonItemsPage.dropDownListItems.newRowmoreButtonDropDownListItems);
        })
    });

    it('Clicking again on more icon should collapse the dropdown list', () => {
        itemsAssemblies.moreButton.click();
    });

    it("Verify that the user is able to enter a valid text in the item code text field", () => {
        itemsAssemblies.itemCodeInputText.sendKeys(newItemCode);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB).then(() => {
            itemsAssemblies.itemCodeInputText.getText().then((itemCode) => {
                MyGlobals.newItemCode = itemCode
            })
        })
        // browser.sleep(3000);
    });

    it("Verify the more drop down menu item\'s content after saving the value of items code", () => {
        common.compareDropDownMenuItemsWithExpectedListItems(itemsAssemblies.moreButton, itemsAssemblies.moreButtonDropDownList, itemsAssemblies.moreButtonDropDownListItems, jsonItemsPage.dropDownListItems.moreButtonDropDownListItems)
    })

    it("Verify that the user is able to access more drop down by hitting ENTER key when More Icon has focus", () => {
        itemsAssemblies.moreButton.sendKeys(protractor.Key.ENTER);
        expect(itemsAssemblies.moreButtonDropDownList.isDisplayed()).toBeTruthy();
    });

    it("Verify that the user is able to access more drop down by hitting SPACE key when More Icon has focus", () => {
        itemsAssemblies.moreButton.sendKeys(protractor.Key.SPACE);
        expect(itemsAssemblies.moreButtonDropDownList.isDisplayed()).toBeTruthy();
    });

    // it("On hovering over each suggestion box in the more icon dropdown should change colour.", () => {
    //     itemsAssemblies.moreButton.click();
    //     common.mouseMove(itemsAssemblies.duplicateOption);
    //     common.retrieveColor(itemsAssemblies.duplicateOption, "background-color", jsonItemsPage.colorCodeRgb.listItemColorOnHover, jsonItemsPage.colorCodeRgba.listItemColorOnHover);
    //     common.mouseMove(itemsAssemblies.deleteOption);
    //     common.retrieveColor(itemsAssemblies.deleteOption, "background-color", jsonItemsPage.colorCodeRgb.listItemColorOnHover, jsonItemsPage.colorCodeRgba.listItemColorOnHover);
    // });

    it("Verify that the user is able to close the more drop down by hitting SPACE key when More Icon has focus", () => {
        itemsAssemblies.moreButton.sendKeys(protractor.Key.SPACE);
    });

    it("Verify that the user is able to access more drop down by hitting Arrow Down key when More Icon has focus", () => {
        itemsAssemblies.moreButton.sendKeys(protractor.Key.ARROW_DOWN);
        expect(itemsAssemblies.moreButtonDropDownList.isDisplayed()).toBeTruthy();
    });

    it("Verify that the user is able to close the more drop down by hitting ENTER key when More Icon has focus", () => {
        itemsAssemblies.moreButton.sendKeys(protractor.Key.ENTER);
    });

    it("Ensure that the user is able to navigate through the drop down list items using keyboard arrow keys", () => {
        common.accessingDropDownListItemsUsingArrowKeys(itemsAssemblies.moreButton.first(), itemsAssemblies.moreButtonDropDownListItems);
    })

    it("Verify that the user is able to get rid of the More drop down by clicking away from it", () => {
        itemsAssemblies.costLibraryPageHeader.click();
    });

    // it('Verify that each cost category row has more icon', () => {
    //     itemsAssemblies.moreButton.each((item) => {
    //         common.mouseMove(item);
    //         expect(item.isDisplayed()).toBeTruthy();
    //     })
    // });

    it('Verify that the user is able to delete a newly added item row', () => {
        itemsAssemblies.retrieveItemRowCountBeforeAdditionDeletionDuplication().then(() => {
            common.clickOnElement(itemsAssemblies.moreButton);
            itemsAssemblies.deleteOption.click().then(() => {
                itemsAssemblies.retrieveItemRowCountAfterAdditionDeletionDuplication();
            })
        })
        
    });

    it("Verify that the item's row count is decreased by one after deleting", () => {
        expect(MyGlobals.ItemRowCountAfterAdditionDeletionDuplication).toEqual(MyGlobals.ItemRowCountBeforeAdditionDeletionDuplication - 1);
    });

    it('Upon deleting the item row, Snackbar should be displayed stating "Item successfully deleted"', () => {
        expect(itemsAssemblies.itemsPageSnackbar.isDisplayed()).toBeTruthy();
    });

    it('Verify that the deleted item row gets displayed once the user selects undo from the snackbar', () => {
        itemsAssemblies.verifyUndoDelete();
    });

    // it("Verify that the user is able to navigate to libraries landing page by clicking on the cost libraries breadcrumb",()=>{
    //     itemsAssemblies.costLibrariesBreadcrumb.click();
    //     expect(libraries.costLibrarySectionHeader.getText()).toBe(jsonCostLibrarySectionData.headers.CLSectionHeader);
    // })
})
