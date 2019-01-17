import{ browser, by } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';


export class TakeoffPage {
    dropDownChevron = browser.element(by.css('[data-test="drop-down-arrow"]'));
    drawingsLink = browser.element(by.css('[data-test="drawings"]'));
    systemsLink = browser.element(by.css('[data-test="systems"]'));
    takeoffLink = browser.element(by.css('[data-test="takeoff"]'));
    ticksheetLink = browser.element(by.css('[data-test="ticksheet"]'));
    
    isDropDownChevronDisplayed() : any {
        if(this.dropDownChevron.isPresent()) return true;
        else return false;
    }

    clickDropDownChevron() : any {
        this.dropDownChevron.click();
        browserWaitUntilVisibilityOf(this.drawingsLink,2000);
    }

    clickDrawingsLink() : any {
        this.drawingsLink.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/drawings',2000);
    }
}

