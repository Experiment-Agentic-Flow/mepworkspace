import { browserWaitUntilElementIsClickable, browserWaitUntilVisibilityOf, browserWaitUntilUrlIs } from "../../common/utils/browser-wait-helper.util";
import { browser, by, ElementFinder, protractor } from "protractor";
import { SearchAndCreateNewItemPopUpPage } from "./searchAndCreateNewItemPopUp.page";
import { PricedItemsPage } from "../../summary/pricedItems/pages/priced-items.page";
import { EstimatesPage } from "../../estimates/pages/estimates.page";

export class AddTakeoffPage {
    startTakeoffButton = browser.element(by.id('btnAddNewTakeoff'));
    cancelEditTakeoffButton = browser.element(by.id('btnCancelNewTakeoff'));
    endTakeoffButton = browser.element(by.id('btnSaveData'));
    itemSelectCell = browser.element(by.id('addNewTakeoffItemSelect'));
    itemDescriptionSearchAndCreateItem = browser.element(by.id('createNewItemDivNewTakeoff'));
    nextSummaryButton = browser.element(by.id('btnNavigateSummary'));
    takeoffListDropDownList = browser.element(by.css('[class^="dx-overlay-wrapper dx-dropdowneditor-overlay"]')).all(by.css('[class^="dx-list-group"]')).first();
    takeoffListSelectCell = browser.element(by.id('addNewTakeoffSystemSelect'));
    itemSelectInputBox = this.itemSelectCell.element(by.css('div[class="ng-input"]')).element(by.tagName('input'));
    sizeDropDownList = browser.element(by.id('main-content')).element(by.tagName('mep-add-takeoff')).element(by.css('[class^="ng-dropdown-panel ticksheetItemSelect grid-takeoff grid-takeoff-size"]'));
    sizeDropDownListOptions = this.sizeDropDownList.all(by.css('[class^="ng-option"]'));
    itemDropDownListOption = browser.element.all(by.css('.ng-dropdown-panel-items .ng-option'));
    addTakeoffRow = browser.element(by.id('main-content')).element(by.tagName('mep-add-takeoff')).element(by.css('[class="row add-takeoff-row"]'));
    sizeSelectCell = this.addTakeoffRow.all(by.css('[class^="grid-takeoff grid-takeoff-size"]')).last().element(by.tagName('input'));
    newTakeoffItemQuantityInputBox = browser.element(by.id('tbNewTakeoffQuantity')).element(by.css('div[class^="dx-texteditor-input-container"]')).element(by.tagName('input'));
    cancelTakeoffButton = browser.element(by.id('btnCancelNewTakeoff'));
    menuButton = browser.element(by.id('verticalMenuOpen'));
    systemsDropDownLink = browser.element(by.css('[data-test="systems-link"]'));
    backToEstimateButton = browser.element(by.css('div[class="vertical-menu-estimates"]')).element(by.css('a[href="/"]'));
    estimateSetUpLink = browser.element(by.css('[data-test="estimate-setup-link"]'));
    itemsDropDownOptions = this.itemSelectCell.element(by.tagName('ng-dropdown-panel')).element(by.css('[class^="ng-dropdown-panel-items"]')).all(by.tagName('div')).get(1).all(by.css('div[class^="ng-option ng-option-child"]'));

    async clickMenuButton(): Promise<void> {
        await this.menuButton.click();
        await browserWaitUntilElementIsClickable(this.estimateSetUpLink, 120000);
    }

     async getAllItemsInDropDownList(): Promise<string[]> {
        const allItemDescriptions: string[] = [];
        const noOfItemDescriptions = await this.itemsDropDownOptions.count();
        for (let i = 0; i <= noOfItemDescriptions - 1; i++) {
          const itemDescription = await this.itemsDropDownOptions.get(i).getText();
          allItemDescriptions.push(itemDescription);
        }
        return allItemDescriptions;
      }

    private async isEstimateSetUpLinkDisplayed(): Promise<boolean> {
        await this.clickMenuButton();
        return await this.estimateSetUpLink.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })

    }

    async clickEstimateSetUpLink(): Promise<void> {
        await this.estimateSetUpLink.click();
    }

    private async isStartTakeoffButtonDisplayed(): Promise<boolean> {
        return await this.startTakeoffButton.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async clickStartTakeoffButton(): Promise<void> {
        const startTakeoffButtonDisplayed = await this.isStartTakeoffButtonDisplayed();
        if (startTakeoffButtonDisplayed === false) { } else {
            await browserWaitUntilElementIsClickable(this.startTakeoffButton, 120000);
            await this.startTakeoffButton.click();
        }
    }

    async clickCancelEditTakeoffButton(): Promise<void> {
        await browserWaitUntilElementIsClickable(this.cancelEditTakeoffButton, 120000);
        await this.cancelEditTakeoffButton.click();
    }

    async clickEndTakeoffButton(): Promise<void> {
        await this.endTakeoffButton.click();
        await browserWaitUntilElementIsClickable(this.nextSummaryButton, 120000);
    }

    async clickItemSelectCell(): Promise<void> {
        await this.itemSelectCell.click();
    }

    async clickSearchAndCreateItemLink(): Promise<void> {
        const searchAndCreateNewItemPopUpPage = new SearchAndCreateNewItemPopUpPage();

        await this.itemDescriptionSearchAndCreateItem.click();
        await browserWaitUntilElementIsClickable(searchAndCreateNewItemPopUpPage.clearButton, 120000);
    }

    async clickTakeoffListSelectCell(): Promise<void> {
        const takeoffListDropDownListDisplayed = await this.isTakeoffListDropDownListDisplayed();
        if (takeoffListDropDownListDisplayed === false) {
            await this.takeoffListSelectCell.click();
            await browserWaitUntilVisibilityOf(this.takeoffListDropDownList, 12000);
        } else { }
    }

    private async isTakeoffListDropDownListDisplayed(): Promise<boolean> {
        return await this.takeoffListDropDownList.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    getRequiredTakeoffListItem(takeoffListItem: string): ElementFinder {
        return browser.element(by.css('div[title="' + takeoffListItem + '"]'));
    }

    getRequiredTakeoffListItemInNextAddRow(takeoffListItem: string): ElementFinder {
        return this.takeoffListDropDownList.element(by.css('div[title="' + takeoffListItem + '"]'));
    }

    async selectTakeoffListItem(takeoffListItem: string): Promise<void> {
        const takeoffListDropDownListDisplayed = await this.isTakeoffListDropDownListDisplayed();
        if (takeoffListDropDownListDisplayed === false) {
            await this.clickTakeoffListSelectCell();
            await browser.actions().mouseMove(this.takeoffListDropDownList).perform();
            await browserWaitUntilElementIsClickable(this.getRequiredTakeoffListItem(takeoffListItem), 12000);
            await browser.actions().mouseMove(this.getRequiredTakeoffListItem(takeoffListItem)).perform();
            await this.getRequiredTakeoffListItemInNextAddRow(takeoffListItem).click();
        } else {
            await browser.actions().mouseMove(this.getRequiredTakeoffListItem(takeoffListItem)).perform();
            await this.getRequiredTakeoffListItem(takeoffListItem).click();
        }
    }

    async isItemSelectInputBoxDisplayed(): Promise<boolean> {
        return await this.itemSelectInputBox.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async selectItem(item: string): Promise<void> {
        const takeoffItemSelectInputBoxDisplayed = await this.isItemSelectInputBoxDisplayed();
        if (takeoffItemSelectInputBoxDisplayed === false) {
            await this.itemSelectCell.click();
        }
        await this.itemSelectInputBox.clear();
        await this.itemSelectInputBox.sendKeys(item);
        await this.itemSelectInputBox.sendKeys(protractor.Key.ENTER);
    }

    async selectExistingItem(itemName: string): Promise<void> {
        await this.itemSelectCell.click();
        const requiredItem = await this.itemDropDownListOption.filter(async (itemOption) => {
            const itemText = await itemOption.getText();
            return itemText === itemName;
        }).first();
        await requiredItem.click();
    }

    async isSizeDropDownListDisplayed(): Promise<boolean> {
        return await this.sizeDropDownList.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async selectSize(size: string): Promise<void> {
        const sizeDropDownListDisplayed = await this.isSizeDropDownListDisplayed();
        if (sizeDropDownListDisplayed === false) {
            await this.sizeSelectCell.click();
        }
        const requiredSize = await this.sizeDropDownListOptions.filter(async (sizeOption) => {
            const sizeText = await sizeOption.getText();
            return sizeText === size;
        }).first();
        await requiredSize.click();
    }

    async clickCancelTakeoffButton(): Promise<void> {
        await this.cancelTakeoffButton.click();
        await browserWaitUntilElementIsClickable(this.startTakeoffButton, 12000);
    }

    async enterQuantity(quantity: number): Promise<void> {
        await this.newTakeoffItemQuantityInputBox.click();
        await this.newTakeoffItemQuantityInputBox.clear();
        await this.newTakeoffItemQuantityInputBox.sendKeys(quantity);
        await this.newTakeoffItemQuantityInputBox.sendKeys(protractor.Key.ENTER);
        await this.clickCancelTakeoffButton();
        await browser.sleep(2500);
    }

    async clickNextSummaryButton(): Promise<void> {
        const pricedItemsPage = new PricedItemsPage();

        await this.nextSummaryButton.click();
        await browserWaitUntilElementIsClickable(pricedItemsPage.closeoutLink, 1200000);
    }

    async clickBackToEstimateButton(estimateName: string): Promise<void> {
        const estimatesPage = new EstimatesPage();

        await this.menuButton.click();
        await this.backToEstimateButton.click();
        await browserWaitUntilElementIsClickable(estimatesPage.getEstimateCardElement(estimateName), 120000);
    }

    async clickSystmesLink() {
        await this.systemsDropDownLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/picklist', 12000);
    }

    async navigateToSystemsPage(): Promise<void> {
        await this.menuButton.click();
        await this.clickSystmesLink();
    }

    async isTakeoffListItemDisplayed(takeoffListItem: string): Promise<boolean> {
        return await this.getRequiredTakeoffListItem(takeoffListItem).isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        });
    }
}