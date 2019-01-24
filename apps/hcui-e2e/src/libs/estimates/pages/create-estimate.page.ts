import{ browser, by, protractor } from 'protractor';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';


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
        const until = protractor.ExpectedConditions;
        
        this.saveEstimateButton.click();        

        const urlIsDrawings = until.urlIs(browser.baseUrl + '/drawings');
        const urlIsBlankDrawings = until.urlIs(browser.baseUrl + '/drawings#_');

        browser.wait(until.or(urlIsDrawings, urlIsBlankDrawings), 20000);
    }
}

