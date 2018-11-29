import{ browser, by } from 'protractor';
import { browserWaitUntilUrlIs } from '../utils/browser-wait-helper.util';

export class CreateEstimatePage {
    estimateName = browser.element(by.xpath('//input[@name="name"]')); 
    saveEstimateButton = browser.element(by.cssContainingText('span.dx-button-text','Save'));
    createEstimatePopup = browser.element(by.xpath('//div[@class="dx-toolbar dx-widget dx-visibility-change-handler dx-collection dx-popup-title"][@role="toolbar"]'));

    enterEstimateName(estimateName) : any {
        this.estimateName.click();
        this.estimateName.clear();
        this.estimateName.sendKeys(estimateName);
    }

    saveEstimate(): any {
        this.saveEstimateButton.click();
        browserWaitUntilUrlIs('http://localhost:4200/drawings', 1000);
    }
}

