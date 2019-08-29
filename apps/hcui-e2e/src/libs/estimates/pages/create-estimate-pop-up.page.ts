import { browser, by } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';


export class CreateEstimatePopUpPage {
    estimateNameInput = browser.element(by.css('[name="name"]'));
    saveEstimateButton = browser.element(by.cssContainingText('span.dx-button-text', 'Create estimate'));
    createEstimatePopup = browser.element(by.xpath('//div[@class="dx-toolbar dx-widget dx-visibility-change-handler dx-collection dx-popup-title"][@role="toolbar"]'));
    imperialUnitRadioButton = browser.element.all(by.className('dx-radiobutton-icon')).first();
    metricUnitRadioButton = browser.element.all(by.className('dx-radiobutton-icon')).last();

    async hasPageLoaded() {
        await browserWaitUntilVisibilityOf(this.estimateNameInput, 5000);
        await browser.sleep(100);
    }
    
    async selectImperialUnit() {
        await this.imperialUnitRadioButton.click();
    }

    async selectMetricUnit() {
        await this.metricUnitRadioButton.click();
    }

    async enterEstimateName(estimateName) {
        await this.estimateNameInput.click();
        await this.estimateNameInput.clear();
        await this.estimateNameInput.sendKeys(estimateName);
    }

    async saveEstimate() {
        await this.saveEstimateButton.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/drawings', 20000);
    }
}

