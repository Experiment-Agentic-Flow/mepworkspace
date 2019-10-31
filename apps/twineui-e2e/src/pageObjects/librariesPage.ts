import { element, by, browser } from "protractor";
import { Common } from "../utils/common.util";
import { MyGlobals } from "../../../../apps/twineui-e2e/globals";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";

const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();
const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json')

export class Libraries {
    librariesHeader = element(by.id("title-header-text"));
    // newLibraryButton = element(by.id("new-cost-libraryButton"));
    addCostLibraryButton = element(by.id("new-library-button"));
    newLibraryDropDownList = element(by.className("dropdown-menu dropdown-list dropdown-menu-right show"));
    newLibraryDropDownListItems = element.all(by.css("ul[class='dropdown-menu dropdown-list dropdown-menu-right show'] li a"));
    importExistingCostLibraryOption = element(by.linkText("Import Existing Cost Library"));
    startFromScratchOption = element(by.linkText("Start from Scratch"));
    costLibrarySectionHeader = element(by.css("div[class='section-title']"));
    defaultCostLibraryName = element(by.id("default-cost-library-card-name"));
    newlyCreatedCostLibraryName = element.all(by.id("cost-library-card-name")).get(0);
    defaultCLOwnerName = element(by.id("cost-libraries-card-owner-info"));
    defaultCostLibraryCard = element(by.id("default-cost-library-tile-view-card"));
    newlyCreatedCostLibraryCard = element.all(by.id("cost-library-tile-view-card")).get(0);
    newlyCreatedCostLibraryImage = element.all(by.id("cost-library-card-default-image")).get(0);
    costLibraryTileStatusIndicator = element.all(by.id("status-indicator"));
    createdLibraryEnableStatusIcon = element.all(by.id("offline-icon"));
    createdLibraryDisableStatusIcon = element.all(by.id("online-icon"));
    costLibraryTiles = element.all(by.className("cost-library-card mr-3"));
    costLibraryImages = element.all(by.css("a img"));
    costLibrarynames = element.all(by.css("div[class='cost-library-name useEllipses'] span"));
    moreButton = element.all(by.className("dropdown-toggle d-flex flex-row more-button"));
    moreMenu = element(by.css("ul[class='dropdown-menu dropdown-list dropdown-menu-right show'][id='cost-library-more-menuList']"));
    moreMenuItems = element.all(by.css("ul[class='dropdown-menu dropdown-list dropdown-menu-right show'][id='cost-library-more-menuList'] li a"));
    deleteCostLibraryButton = element.all(by.id("bsdropdown-noroute-item-Delete"));
    enableCostLibraryIcon = element.all(by.css("i[class='ticons ticons-check white-icon']"));
    disableCostLibraryIcon = element.all(by.css("i[class='ticons ticons-eye_visibility_off white-icon']"));
    deleteInputText = element(by.css("logic-costLibraryDeleteConfirmModal"));
    cancelButton = element.all(by.css("primary-button[text='CANCEL']"));
    deleteButton = element(by.id("ok-costLibraryDeleteConfirmModalButton"));
    costLibrarySnackbar = element(by.css("tr td[class='snacktext']"));
    confirmationDialogBox = element.all(by.id("dialog-box"));
    dialogBoxTitle = element.all(by.id("confirm-delete"));
    dialogBoxDescription = element.all(by.css("#confirm-permanently-delete > span"));
    typeDeleteLabel = element.all(by.id("type-delete"));

    //Method to retrieve cost library tile count before creation of new cost library
    async retrieveCLTileCountBeforeCreationDeletion(): Promise<number> {
        await common.retrieveCount(this.costLibraryTiles);
        MyGlobals.clTileCountBeforeCreationDeletion = MyGlobals.retrievedCount;
        return MyGlobals.clTileCountBeforeCreationDeletion;
    }

    //Method to retrieve cost library tile count after creation of new cost library
    async retrieveCLTileCountAfterCreationDeletion(): Promise<number> {
        await common.retrieveCount(this.costLibraryTiles);
        MyGlobals.clTileCountAfterCreationDeletion = MyGlobals.retrievedCount;
        return MyGlobals.clTileCountAfterCreationDeletion;
    }

    //Method to make sure that the Import existing cost library option is disabled and grayed out
    // ensureImportFromExistingCLOptionIsDisabled(): void {
    //     this.newLibraryButton.click().then(() => {
    //         expect(this.newLibraryDropDownListItems.first().getCssValue("color")).toBe(jsonCostLibrarySectionData.cssAttributeValue.importExistingCLOptionColor);
    //         expect(this.newLibraryDropDownListItems.first().getCssValue("cursor")).toBe(jsonCostLibrarySectionData.cssAttributeValue.importExistingCLOptionCursor);
    //         expect(this.newLibraryDropDownListItems.first().isEnabled()).toBeFalsy();
    //     }).then(() => {
    //         this.newLibraryButton.click();
    //     })
    // }

    //Method to delete all the existing cost llibraries
    deleteExistingCostLibraries(): any {
        this.costLibraryTiles.count().then((tileCount) => {
            if (tileCount > 1) {
                for (let i = tileCount; i > 1; i--) {
                    common.mouseMove(this.moreButton.get(0));
                    this.moreButton.get(0).click();
                    this.deleteCostLibraryButton.get(0).click();
                    browser.driver.switchTo().activeElement().sendKeys(jsonCostLibrarySectionData.inputText.Delete);
                    this.deleteButton.click();
                    expect(this.costLibrarySnackbar.isDisplayed).toBeTruthy();
                    browser.sleep(5000);
                }
            }
        });
    }

    //Method to verify that the delete button(confirmation dialog box) is enabled upon entering the valid text
    verifyDeleteIsEnabledOnlyUponEnteringValidText(inputText, booleanValue): void {
        this.moreButton.first().click();
        this.moreMenuItems.last().click();
        this.deleteInputText.first().click();
        browser.driver.switchTo().activeElement().sendKeys(inputText);
        expect(this.deleteButton.first().isEnabled()).toBe(booleanValue);
        this.cancelButton.first().click();
    }

    //Method to delete a cost library
    deleteACostLibrary(): any {
        this.moreButton.first().click();
        this.moreMenuItems.get(1).click();
        this.deleteInputText.first().click();
        browser.driver.switchTo().activeElement().sendKeys(jsonCostLibrarySectionData.inputText.Delete);
        this.deleteButton.first().click().then(() => {
            browserWaitHelper.waitForInvisibilityOfElement(this.costLibrarySnackbar);
            this.retrieveCLTileCountAfterCreationDeletion();
        })
    }
}