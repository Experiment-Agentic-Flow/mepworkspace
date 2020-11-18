import { browser, by } from "protractor";
import { browserWaitUntilElementIsClickable } from "../../common/utils/browser-wait-helper.util";
import { NavigationMenuPage } from "../../takeoff-ticksheet/pages/navigation-menu.page";

export class FullscreenTakeoff {
    navigationMenu = new NavigationMenuPage();

    searchIcon = browser.element(by.id('estimateTakeoffSearch'));
    auditTrailIcon = browser.element(by.id('estimateTakeoffAuditTrail'));
    searchInputBox = browser.element(by.id('contentSearchInput'));
    searchButton = browser.element(by.id('btnSearch'));
    busyIndicator = browser.element(by.css('#searchSpinner [data-test="mep-busy-spinner"]'));

    async searchIconDisplayed(): Promise<boolean> {
        return await this.searchIcon.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async auditTrailIconDisplayed(): Promise<boolean> {
        return await this.auditTrailIcon.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async clickSearchIcon(): Promise<void> {
        const openSearch = await this.searchIconDisplayed();
        if (openSearch === false) { } else {
            await browserWaitUntilElementIsClickable(this.searchIcon, 120000);
            await this.searchIcon.click();
        }
    }

    async enterSearchText(searchString: string): Promise<void> {
        await this.searchInputBox.click();
        await this.searchInputBox.clear();
        await this.searchInputBox.sendKeys(searchString);
    }

    async clickOnSearchButton(): Promise<void> {
        await this.searchButton.click();
    }

    async clickAuditTrailIcon(): Promise<void> {
        const openAuditTrail = await this.auditTrailIconDisplayed();
        if (openAuditTrail === false) { } else {
            await browserWaitUntilElementIsClickable(this.auditTrailIcon, 120000);
            await this.auditTrailIcon.click();
        }
    }

    async getSearchInputText(): Promise<string> {
        return await this.searchInputBox.getAttribute('value');
    }
}