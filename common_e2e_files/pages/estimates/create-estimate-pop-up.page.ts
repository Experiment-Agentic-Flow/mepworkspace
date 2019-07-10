import { browser, by, protractor } from 'protractor';
import { browserWaitUntilUrlIs } from '../../../common_e2e_files/utils/browser-wait-helper.util';


export class CreateEstimatePopUpPage {
    estimateName = browser.element(by.xpath('//input[@name="name"]'));
    saveEstimateButton = browser.element(by.cssContainingText('span.dx-button-text', 'Create estimate'));
    createEstimatePopup = browser.element(by.xpath('//div[@class="dx-toolbar dx-widget dx-visibility-change-handler dx-collection dx-popup-title"][@role="toolbar"]'));
    imperialUnitRadioButton = browser.element.all(by.className('dx-radiobutton-icon')).first();
    metricUnitRadioButton = browser.element.all(by.className('dx-radiobutton-icon')).last();

    selectImperialUnit() {
        this.imperialUnitRadioButton.click();
    }

    selectMetricUnit() {
        this.metricUnitRadioButton.click();
    }

    enterEstimateName(estimateName) {
        this.estimateName.click();
        this.estimateName.clear();
        this.estimateName.sendKeys(estimateName);
    }

    saveEstimate() {
        this.saveEstimateButton.click();
        browserWaitUntilUrlIs(browser.baseUrl + '/drawings', 20000);
    }
}

