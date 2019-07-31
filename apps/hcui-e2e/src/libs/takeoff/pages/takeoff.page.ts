import{ browser, by, promise } from 'protractor';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';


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

    clickMenuButton(): Promise<void> {
        return <any>this.menuButton.click();
    }

    async clickDrawingsLink() {
        await browser.actions().mouseMove(this.drawingsDropDownLink).perform();
        await this.drawingsDropDownLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/drawings',120000);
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

