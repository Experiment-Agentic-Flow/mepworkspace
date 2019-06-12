import { element, by, protractor, browser } from "protractor";
import { CostLibraryCreationWizard } from "./costLibraryCreationWizard";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { Common } from "../utils/common.util";
import { MyGlobals } from "../../../../apps/oldtwine-e2e/globals";

const costLibraryCreationWizard = new CostLibraryCreationWizard();
const browserWaitHelper = new BrowserWaitHelper();
const common = new Common();

const jsonCostLibraryCreationWizard = require('../testData/costLibraryCreationWizardData.json')
const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json')

const newCLName = common.fnRandomChar();

export class Libraries {
    librariesHeader = element(by.id("title-header-text"));
    newLibraryButton = element(by.id("new-cost-libraryButton"));
    newLibraryDropDownList = element(by.className("dropdown-menu dropdown-list dropdown-menu-right show"));
    newLibraryDropDownListItems = element.all(by.css("ul[class='dropdown-menu dropdown-list dropdown-menu-right show'] li a"));
    importExistingCostLibraryOption = element(by.linkText("Import Existing Cost Library"));
    startFromScratchOption = element(by.linkText("Start from Scratch"));
    costLibrarySectionHeader = element(by.css("div[class='section-title']"));
    defaultCostLibraryName = element(by.id("default-cost-library-card-name"));
    defaultCLOwnerName = element(by.id("cost-libraries-card-owner-info"));
    defaultCostLibraryCard = element(by.id("default-cost-library-tile-view-card"));
    costLibraryTiles = element.all(by.className("cost-library-card mr-3"));
    costLibraryImages = element.all(by.css("a img"));
    costLibrarynames = element.all(by.css("div[class='cost-library-name useEllipses'] span"));
    moreButton = element.all(by.className("flexColumnStatic mat-icon more-icon mat-icon-no-color"));
    moreMenu = element(by.css("ul[class='dropdown-menu dropdown-list dropdown-menu-right show'][id='cost-library-more-menuList']"));
    moreMenuItems = element.all(by.css("ul[class='dropdown-menu dropdown-list dropdown-menu-right show'][id='cost-library-more-menuList'] li a"));
    deleteCostLibraryButton = element.all(by.id("bsdropdown-noroute-item-Delete"));
    enableCostLibraryIcon = element.all(by.css("i[class='ticons ticons-check white-icon']"));
    disableCostLibraryIcon = element.all(by.css("i[class='ticons ticons-eye_visibility_off white-icon']"));
    deleteInputText = element.all(by.css("div[id='delete-text']"));
    // element(by.css("input[class='delete-textinput ng-pristine ng-valid ng-touched']"));
    cancelButton = element.all(by.css("primary-button[text='CANCEL']"));
    deleteButton = element.all(by.css("button[ng-reflect-ng-class='text-button-medium,text-button']"));

    //Method to create new cost library using dynamic cost library name
    createNewCostLibrary(): void {
        this.newLibraryButton.sendKeys(protractor.Key.ENTER, protractor.Key.DOWN, protractor.Key.DOWN, protractor.Key.ENTER);
        browserWaitHelper.waitForTextToBePresentInElement(costLibraryCreationWizard.wizard1Header, jsonCostLibraryCreationWizard.titles.page1Title);
        costLibraryCreationWizard.nextButton.click().then(() => {
            common.clearTextFieldAndInputText(costLibraryCreationWizard.clNameInputText, newCLName);
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
            costLibraryCreationWizard.retrieveDynamicInputEnteredIntoCLName();
        }).then(() => {
            costLibraryCreationWizard.createButton.click();
        })
    }

    //Method to retrieve cost library tile count before creation of new cost library
    async retrieveCLTileCountBeforeCreation(): Promise<number> {
        await common.retrieveCount(this.costLibraryTiles);
        MyGlobals.clTileCountBeforeCreation = MyGlobals.retrievedCount;
        return MyGlobals.clTileCountBeforeCreation;
    }

    //Method to retrieve cost library tile count after creation of new cost library
    async retrieveCLTileCountAfterCreation(): Promise<number> {
        await common.retrieveCount(this.costLibraryTiles);
        MyGlobals.clTileCountAfterCreation = MyGlobals.retrievedCount;
        return MyGlobals.clTileCountAfterCreation;
    }

    //Method to make sure that the Import existing cost library option is disabled and grayed out
    ensureImportFromExistingCLOptionIsDisabled(): void {
        this.newLibraryButton.click().then(() => {
            expect(this.newLibraryDropDownListItems.first().getCssValue("color")).toBe(jsonCostLibrarySectionData.cssAttributeValue.importExistingCLOptionColor);
            expect(this.newLibraryDropDownListItems.first().getCssValue("cursor")).toBe(jsonCostLibrarySectionData.cssAttributeValue.importExistingCLOptionCursor);
            expect(this.newLibraryDropDownListItems.first().isEnabled()).toBeFalsy();
        }).then(() => {
            this.newLibraryButton.click();
        })
    }

    //Method to delete all the existing cost llibraries
    deleteExistingCostLibraries(): any {
        this.costLibraryTiles.count().then((tileCount) => {
            if (tileCount > 1) {
                for (let i = tileCount; i > 1; i--) {
                    console.log(i)
                    common.mouseMove(this.moreButton.get(1));
                    this.moreButton.get(1).click().then(() => {
                        this.deleteCostLibraryButton.first().click()
                        this.deleteInputText.first().click()
                        browser.driver.switchTo().activeElement().sendKeys("delete");
                        this.deleteButton.click().then(() => {
                            browser.sleep(5000);
                        })
                    })
                }
            }
        })
    }
}