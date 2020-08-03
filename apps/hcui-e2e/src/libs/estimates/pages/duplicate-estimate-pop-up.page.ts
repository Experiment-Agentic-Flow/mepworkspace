import { browser, by, protractor, ElementArrayFinder, ExpectedConditions } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf, browserWaitUntilElementIsClickable, browserWaitUntilUrlContains } from '../../common/utils/browser-wait-helper.util';
import { EstimatesPage } from './estimates.page';

export class DuplicateEstimatePopUpPage {
    estimateNameInput = browser.element(by.css('[name="name"]'));
    estimateIdInput = browser.element(by.css('input[name="estimateid"]'));
    duplicateEstimatePopup = browser.element(by.xpath('//div[@class="dx-toolbar dx-widget dx-visibility-change-handler dx-collection dx-popup-title"][@role="toolbar"]'));
    duplicateEstimateForm = browser.element(by.id('formDuplicate'));
    duplicateEstimateButton = browser.element(by.css('[role="button"][aria-label="Duplicate"]'));  
    cancelDuplicateEstimateButton = browser.element(by.css('[role="button"][aria-label="Cancel"]'));  
    estimateNameMandatoryMark = browser.element.all(by.css('.dx-field-item-required-mark')).get(0);
    estimateIDMandatoryMark = browser.element.all(by.css('.dx-field-item-required-mark')).get(1);
    estimateNameValidationMessage = browser.element.all(by.css('.dx-validationsummary-item-content')).get(0);
    estimateIDValidationMessage = browser.element.all(by.css('.dx-validationsummary-item-content')).get(1);
    scheduleItemsRoleBox = browser.element(by.css('[role="checkbox"] [name="scheduleItems"]'));
    systemsRoleBox = browser.element(by.css('[role="checkbox"] [name="systems"]'));
    closeoutRoleBox = browser.element(by.css('[role="checkbox"] [name="closeout"]'));
    laborColumnRoleBox = browser.element(by.css('[role="checkbox"] [name="laborColumn"]'));
    

    async cancelEstimate(): Promise<void> {
        await this.cancelDuplicateEstimateButton.click();
        await browserWaitUntilInvisibilityOf(this.duplicateEstimatePopup, 120000);
    }  

    async hasPageLoaded() {
        await browserWaitUntilVisibilityOf(this.estimateNameInput, 5000);
        await browser.sleep(100);
    }

    async enterEstimateName(estimateName): Promise<void> {
        await this.estimateNameInput.click();
        await this.estimateNameInput.clear();
        await this.estimateNameInput.sendKeys(estimateName);
    }

    async enterEstimateId(estimateId): Promise<void> {
        await this.estimateIdInput.click();
        await this.estimateIdInput.clear();
        await this.estimateIdInput.sendKeys(estimateId);
    }

    async saveDuplicateEstimate(): Promise<void> {
        await this.duplicateEstimateButton.click();
        const withEstimateSetupUrl = ExpectedConditions.urlIs(browser.baseUrl + '/estimate-setup/drawings');
        const withoutEstimateSetupUrl = ExpectedConditions.urlIs(browser.baseUrl + '/drawings');
        await browser.wait(ExpectedConditions.or(withEstimateSetupUrl, withoutEstimateSetupUrl), 120000);
    }

    async isEstimateIDMandatoryDisplayed(): Promise<boolean> {
        return this.estimateIDMandatoryMark.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isScheduleItemsBoxDisplayed(): Promise<boolean> {
        return this.scheduleItemsRoleBox.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isSystemsBoxDisplayed(): Promise<boolean> {
        return this.systemsRoleBox.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isCloseoutBoxDisplayed(): Promise<boolean> {
        return this.closeoutRoleBox.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isLaborUnitsBoxDisplayed(): Promise<boolean> {
        return this.laborColumnRoleBox.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async saveDuplicateEstimateWithoutData(): Promise<void> {
        await this.estimateNameInput.click();
        await this.estimateNameInput.clear();
        await this.estimateIdInput.click();
        await this.estimateIdInput.clear();
        await this.duplicateEstimateButton.click();
        await browserWaitUntilVisibilityOf(this.duplicateEstimatePopup, 1200);
    }

    async cancelDuplicateEstimate(): Promise<void> {
        await this.cancelDuplicateEstimateButton.click();
        await browserWaitUntilInvisibilityOf(this.duplicateEstimatePopup, 120000);
    }
}

