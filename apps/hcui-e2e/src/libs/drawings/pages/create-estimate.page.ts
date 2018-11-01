import{ browser, by } from 'protractor';
import { CreateViewDeleteEstimatesHelperUtil } from '../utils/create-view-delete-estimates-helper.util';

export class CreateEstimatePage {
    //estimateName = browser.element(by.className('dx-texteditor-input')); 
    estimateName = browser.element(by.xpath('//input[@name="name"]')); 
    saveEstimateButton = browser.element(by.css('body > div.dx-overlay-wrapper.dx-popup-wrapper.dx-overlay-modal.dx-overlay-shader > div > div.dx-popup-content > div > mep-newestimate > form > dx-form > div.dx-layout-manager.dx-widget > div > div > div:nth-child(6) > div > div > div'));

    enterEstimateName(estimateName) : any {
        this.estimateName.clear();
        this.estimateName.sendKeys(estimateName);
    }

    saveEstimate(): any {
        this.saveEstimateButton.click();
    }
}

