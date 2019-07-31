import { browser, by, protractor } from 'protractor';
import { browserWaitUntilUrlIs } from '../../common/utils/browser-wait-helper.util';


export class CreateEstimatePopUpPage {
    estimateName = browser.element(by.xpath('//input[@name="name"]'));
    saveEstimateButton = browser.element(by.cssContainingText('span.dx-button-text', 'Create estimate'));
    createEstimatePopup = browser.element(by.xpath('//div[@class="dx-toolbar dx-widget dx-visibility-change-handler dx-collection dx-popup-title"][@role="toolbar"]'));
    imperialUnitRadioButton = browser.element.all(by.className('dx-radiobutton-icon')).first();
    metricUnitRadioButton = browser.element.all(by.className('dx-radiobutton-icon')).last();

    async selectImperialUnit() {
        await this.imperialUnitRadioButton.click();
    }

    async selectMetricUnit() {
        await this.metricUnitRadioButton.click();
    }

    async enterEstimateName(estimateName) {
        await this.estimateName.click();
        await this.estimateName.clear();
        await this.estimateName.sendKeys(estimateName);
    }

    async saveEstimate() {
        await this.saveEstimateButton.click();
        await browserWaitUntilUrlIs(browser.baseUrl + '/drawings', 20000);
    }
}

