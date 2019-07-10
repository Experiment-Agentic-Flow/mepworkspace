import{ browser, by } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';


export class TakeoffPage {
    menuButton = browser.element(by.id('verticalMenuOpen'));
    drawingsDropDownLink = browser.element(by.css('[data-test="drawings-link"]'));
    systemsDropDownLink = browser.element(by.css('[data-test="systems-link"]'));
    takeoffDropDownLink = browser.element(by.css('[data-test="takeoff-link"]'));
    ticksheetDropDownLink = browser.element(by.css('[data-test="ticksheet-link"]'));
    summaryDropDownLink = browser.element(by.css('[data-test="summary-link"]'));
    
    isMenuButtonDisplayed() : any {
        this.menuButton.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false
        })
    }

    async clickMenuButton() {
        await this.menuButton.click();
            //await browserWaitUntilVisibilityOf(this.drawingsDropDownLink,12000);
    }

    clickDrawingsLink() : any {
        browser.actions().mouseMove(this.drawingsDropDownLink).perform();
        this.drawingsDropDownLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/drawings',120000);
    }

    async clickSummaryLink() {
        await this.summaryDropDownLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/summary',20000);
    }

    async clickSystmesLink() {
        await this.systemsDropDownLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/picklist', 12000);
    }
}

