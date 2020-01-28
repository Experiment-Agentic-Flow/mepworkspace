import { NavigationHelper } from "../utils/navigationHelper.util";
import { Common } from "../utils/common.util";
import { Libraries } from "../pageObjects/librariesPage";
import { CostLibraryCreationWizard } from "../pageObjects/costLibraryCreationWizard";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { browser } from "protractor";
import { LoginPage } from "../pageObjects/loginPage";
import { protractor } from "protractor/built/ptor";
import { MyGlobals } from "../../globals";
import { LeftNavigationPanel } from '../pageObjects/leftNavigationPanel';
import { ItemsAssemblies } from "../pageObjects/itemsAssembliesPage";

const itemsAssembliesPage = new ItemsAssemblies;
const navigationHelper = new NavigationHelper();
const browserWaitHelper = new BrowserWaitHelper();
const common = new Common();
const leftNavigationPanel = new LeftNavigationPanel();
const params = browser.params;
const loginPage = new LoginPage();
const libraries = new Libraries();
const costLibraryCreationWizard = new CostLibraryCreationWizard();

const jsonCostLibraryCreationWizard = require('../testData/costLibraryCreationWizardData.json')
const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json')

describe("Verify the cost library section", () => {

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
    });

    it("User should be able to navigate to cost libraries landing page from dashboard page", () => {
        navigationHelper.navigateToCostLibrariesPage();
    });

    it("Verify the cost libraries section header", () => {
        expect(libraries.costLibrarySectionHeader.getText()).toBe(jsonCostLibrarySectionData.headers.CLSectionHeader);
    });

    it("Verify that the user is able to access new library drop down by clicking on NEW LIBRARY drop down button", () => {
        expect(libraries.newLibraryButton.getText()).toBe(jsonCostLibrarySectionData.buttonText.newLibrary);
        libraries.newLibraryButton.click();
        expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the new library drop down by clicking on the new library drop down button once again", () => {
        libraries.newLibraryButton.click();
    })

    it("Verify that the user is able to access new library drop down by hitting ENTER key when NEW LIBRARY drop down button has focus", () => {
        libraries.newLibraryButton.sendKeys(protractor.Key.ENTER);
        expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the new library drop down by hitting ENTER key when NEW LIBRARY drop down button has focus", () => {
        libraries.newLibraryButton.sendKeys(protractor.Key.ENTER);
    })

    it("Verify that the user is able to access new library drop down by hitting SPACE key when NEW LIBRARY drop down button has focus", () => {
        libraries.newLibraryButton.sendKeys(protractor.Key.SPACE);
        expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the new library drop down by hitting SPACE key when NEW LIBRARY drop down button has focus", () => {
        libraries.newLibraryButton.sendKeys(protractor.Key.SPACE);
    })

    it("Verify that the user is able to get rid of the new library drop down by clicking away from it", () => {
        libraries.newLibraryButton.click();
        expect(libraries.newLibraryDropDownList.isDisplayed()).toBeTruthy();
        libraries.costLibrarySectionHeader.click();
    })

    it("Verify the drop down menu item\'s content", () => {
        common.compareDropDownMenuItemsWithExpectedListItems(libraries.newLibraryButton, libraries.newLibraryDropDownList, libraries.newLibraryDropDownListItems, jsonCostLibrarySectionData.dropDownListItems.newLibrary)
    })

    it("Verify that the Import Existing Cost Library option is disabled", () => {
        libraries.ensureImportFromExistingCLOptionIsDisabled();
    })

    it("Verify that the user is able to select a drop down option through keyboard action", () => {
        libraries.newLibraryButton.sendKeys(protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.TAB, protractor.Key.ENTER)
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
        costLibraryCreationWizard.escIcon.click();
    })

    it("Verify that the user is able to navigate through the drop-down list items using arrow down key and select an option from the drop down", () => {
        libraries.newLibraryButton.sendKeys(protractor.Key.ENTER, protractor.Key.DOWN, protractor.Key.DOWN, protractor.Key.ENTER)
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
        costLibraryCreationWizard.escIcon.click();
    })

    it("Verify that by default, sample cost library tile should be displayed", () => {
        expect(libraries.defaultCostLibraryCard.isDisplayed()).toBeTruthy();
        expect(libraries.defaultCostLibraryName.getText()).toBe(jsonCostLibrarySectionData.costLibraryTileDetails.defaultCostLibraryName);
        expect(libraries.defaultCLOwnerName.getText()).toBe(jsonCostLibrarySectionData.costLibraryTileDetails.defaultCLOwnerName);
    })

    it("Ensure the presence of more button on sample cost library tile", () => {
        expect(libraries.moreButton.first().isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to access more menu by clicking on more button", () => {
        common.clickOnElement(libraries.moreButton.first());
        expect(libraries.moreMenu.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close more menu by clicking on the more button once again", () => {
        libraries.moreButton.first().click();
    })

    it("Verify that the user is able to access more menu by hitting ENTER key when more button has focus", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
        expect(libraries.moreMenu.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close more menu by hitting ENTER key when more button has focus", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    })

    it("Verify that the user is able to access more menu by hitting SPACE key when more button has focus", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
        expect(libraries.moreMenu.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close more menu by hitting SPACE key when more button has focus", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
    })

    it("Verify that the user is able to navigate through the CL tile more options using arrow down key", () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER, protractor.Key.DOWN, protractor.Key.DOWN);
        libraries.moreButton.first().click();
    })

    it("Verify that the user is able to get rid of the more menu by clicking away from it", () => {
        libraries.moreButton.first().click();
        expect(libraries.moreMenu.isDisplayed()).toBeTruthy();
        libraries.costLibrarySectionHeader.click();
    })

    it("Verify the more menu item\'s content", () => {
        common.compareDropDownMenuItemsWithExpectedListItems(libraries.moreButton.first(), libraries.moreMenu, libraries.moreMenuItems, jsonCostLibrarySectionData.dropDownListItems.moreMenu)
    })

    it("Verify that the newly created cost library is displayed under cost library section", () => {
        libraries.retrieveCLTileCountBeforeCreationDeletion();
        costLibraryCreationWizard.createNewCostLibraryWithDynamicCLName();
        navigationHelper.navigateToCostLibrariesPage();
        libraries.costLibrarynames.get(1).getText().then((text) => {
            expect(text).toBe(MyGlobals.costLibrariesList[0]);
            libraries.retrieveCLTileCountAfterCreationDeletion();
        })
    })

    it("Make sure that the cost library tile count is incremented by 1 after creating a new cost library", () => {
        expect(MyGlobals.clTileCountAfterCreationDeletion).toEqual(MyGlobals.clTileCountBeforeCreationDeletion + 1);
    })

    it("Make sure that the newly created cost library tile has more button", () => {
        expect(libraries.moreButton.get(1).isDisplayed()).toBeTruthy();
    })

    it('Verify that the user is able to delete all the existing cost libraries', () => {
        libraries.deleteExistingCostLibraries();
    });

    it('Create a new cost library', () => {
        costLibraryCreationWizard.createNewCostLibraryWithDynamicCLName();
    });

    it("User should be able to navigate to cost libraries landing page from cost library items page", () => {
        leftNavigationPanel.librariesLink.click();
    });

    it('Verify that the newly created cost library is in offline state', () => {
        expect(libraries.disableCostLibraryIcon.first().isDisplayed()).toBeTruthy();
    });

    it('Verify the more menu options of the newly created cost library which is in offline state', () => {
        common.compareDropDownMenuItemsWithExpectedListItems(libraries.moreButton.first(), libraries.moreMenu, libraries.moreMenuItems, jsonCostLibrarySectionData.dropDownListItems.moreMenu)
    })

    it('Enable library sharing for the newly created cost library', () => {
        libraries.moreButton.first().click();
        libraries.moreMenuItems.get(0).click();
        expect(libraries.costLibrarySnackbar.isDisplayed()).toBeTruthy();
    })

    it('Verify that the newly created cost library tile changes to display its online status', () => {
        expect(libraries.enableCostLibraryIcon.first().isDisplayed()).toBeTruthy();
    })

    it('Verify the more menu options of the newly created cost library after enabling the library sharing', () => {
        common.compareDropDownMenuItemsWithExpectedListItems(libraries.moreButton.first(), libraries.moreMenu, libraries.moreMenuItems, jsonCostLibrarySectionData.dropDownListItems.sharedLibraryMoreMenu)
    })

    it('Create another cost library', () => {
        costLibraryCreationWizard.createNewCostLibraryWithDynamicCLName()
    });

    it("User should be able to navigate to cost libraries landing page from cost library items page", () => {
        leftNavigationPanel.librariesLink.click();
    });

    it('Verify that the newly created cost library is in offline state', () => {
        expect(libraries.disableCostLibraryIcon.first().isDisplayed()).toBeTruthy();
    });

    it('Verify the more menu options of the newly created cost library which is in offline state', () => {
        common.compareDropDownMenuItemsWithExpectedListItems(libraries.moreButton.first(), libraries.moreMenu, libraries.moreMenuItems, jsonCostLibrarySectionData.dropDownListItems.moreMenu)
    })

    it('Verify that the user is able to disable library sharing', () => {
        libraries.moreButton.get(1).click();
        libraries.moreMenuItems.get(0).click();
        expect(libraries.costLibrarySnackbar.isDisplayed()).toBeTruthy();
        expect(libraries.disableCostLibraryIcon.get(1).isDisplayed()).toBeTruthy();
    })

    it('Verify that the confirmation dialog box is displayed upon selecting delete option from more menu', () => {
        libraries.moreButton.first().click();
        libraries.moreMenuItems.get(1).click();
        expect(libraries.confirmationDialogBox.first().isDisplayed()).toBeTruthy();
    })

    it('Verify the UX of confirmation dialog box', () => {
        expect(libraries.dialogBoxTitle.first().getText()).toBe(jsonCostLibrarySectionData.confirmationDialogBox.title);
        expect(libraries.dialogBoxDescription.first().getText()).toBe(jsonCostLibrarySectionData.confirmationDialogBox.description);
        expect(libraries.typeDeleteLabel.first().getText()).toBe(jsonCostLibrarySectionData.confirmationDialogBox.label);
    })

    it("By default, delete button should be in disabled state and cancel button should be enabled state", () => {
        expect(libraries.deleteButton.first().isEnabled()).toBe(false);
    })

    it('Upon clicking cancel, confirmation dialog box should disappear', () => {
        libraries.cancelButton.first().click();
    })

    it('Delete button should be enabled upon typing delete in the delete text box', () => {
        libraries.verifyDeleteIsEnabledOnlyUponEnteringValidText(jsonCostLibrarySectionData.inputText.Delete, true)
        libraries.verifyDeleteIsEnabledOnlyUponEnteringValidText(jsonCostLibrarySectionData.inputText.DELETE, true)
    })

    it('Make sure that the delete button is not enabled upon typing something else other than "delete"', () => {
        libraries.verifyDeleteIsEnabledOnlyUponEnteringValidText(jsonCostLibrarySectionData.buttonText.newLibrary, false)
    })

    it('Verify that the user is able to delete a cost library', async () => {
        await libraries.retrieveCLTileCountBeforeCreationDeletion();
        libraries.deleteACostLibrary();
    })

    it('Make sure that the cost library tile count is decremented by 1 after deleting a cost library', () => {
        expect(MyGlobals.clTileCountAfterCreationDeletion).toEqual(MyGlobals.clTileCountBeforeCreationDeletion - 1);
    })

    it('Verify that the user is able to delete all the existing cost libraries', () => {
        libraries.deleteExistingCostLibraries();
    });

    it('Verify that there are only 1 cost libraries left after deleting all existing cost libraries', () => {
        libraries.retrieveCLTileCountAfterCreationDeletion().then(() => {
            expect(MyGlobals.clTileCountAfterCreationDeletion).toEqual(1);
        })
    })

    // it('Make sure that the more button of the last existing cost library do not have delete opton', () => {
    //     common.compareDropDownMenuItemsWithExpectedListItems(libraries.moreButton.get(1), libraries.moreMenu, libraries.moreMenuItems, jsonCostLibrarySectionData.lastExistingCostLibrary);
    // })
});