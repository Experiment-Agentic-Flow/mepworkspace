import{ browser, by } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilVisibilityOf } from '../../../common_e2e_files/utils/browser-wait-helper.util';


export class TakeoffPage {
    dropDownChevron = browser.element(by.css('[data-test="drop-down-arrow"]'));
    drawingsDropDownLink = browser.element(by.css('[data-test="drawings-link"]'));
    systemsDropDownLink = browser.element(by.css('[data-test="systems-link"]'));
    takeoffDropDownLink = browser.element(by.css('[data-test="takeoff-link"]'));
    ticksheetDropDownLink = browser.element(by.css('[data-test="ticksheet-link"]'));
    summaryDropDownLink = browser.element(by.css('[data-test="summary-link"]'));
    
    isDropDownChevronDisplayed() : any {
        this.dropDownChevron.isDisplayed().then(()=>{
            return true;
        },()=>{
            return false
        })
    }

    async clickDropDownChevron() {
        await this.dropDownChevron.click();
        await browserWaitUntilVisibilityOf(this.drawingsDropDownLink,2000);
    }

    clickDrawingsLink() : any {
        this.drawingsDropDownLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/drawings',2000);
    }

    async clickSummaryLink() {
        await this.summaryDropDownLink.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/summary',20000);
    }
}

