<<<<<<< HEAD
import { browser, by, ElementArrayFinder, ExpectedConditions } from 'protractor';
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
=======
import { browser, by, protractor, ElementArrayFinder, ExpectedConditions } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
>>>>>>> b51787fe49345176096205ea4a26ca7655aa54e8
import { EstimatesPage } from './estimates.page';

export enum EstimateLaborUnits {
    TrimbleLabor = "Trimble Labor",
    MCAALabor = "MCAA Labor",
    NoLaborUnitRequired = "No Labor Unit Required"
};

export enum EstimateMeasurementUnits {
    USCustomaryUnit = "US customary units (feet, inches)",
    MetricUnit = "Metric (centimeters, meters)",
    NoMeasurementUnitRequired = "No Measurement Unit Required"
};

export class CreateEstimatePopUpPage {
    estimateNameInput = browser.element(by.css('[name="name"]'));
    estimateIdInput = browser.element(by.css('input[name="estimateid"]'));
    saveEstimateButton = browser.element(by.cssContainingText('span.dx-button-text', 'Create estimate'));
    duplicateEstimateButton = browser.element(by.cssContainingText('span.dx-button-text', 'Duplicate'));
    saveEstimateAfterEditButton = browser.element(by.cssContainingText('span.dx-button-text', 'Save estimate'));
    createEstimatePopup = browser.element(by.xpath('//div[@class="dx-toolbar dx-widget dx-visibility-change-handler dx-collection dx-popup-title"][@role="toolbar"]'));
    createEstimateForm = browser.element(by.id('formEstimate'));
    selectedLaborUnit = this.createEstimateForm.element(by.css('div[class^="dx-selectbox dx-textbox dx-texteditor dx-dropdowneditor-button-visible"]')).element(by.css('input[name="laborUnits"]'));
    metricUnitRadioButton = browser.element.all(by.className('dx-radiobutton-icon')).last();
    laborUnitsComboBox = browser.element(by.css("div[class^='dx-selectbox dx-textbox dx-texteditor dx-dropdowneditor']"));
    cancelEstimateButton = browser.element(by.id('btnCancelNewEstimate'));
    cancelDuplicateEstimateButton = browser.element(by.css('[ng-reflect-text="Cancel"]'));
    measurementUnitsText = browser.element(by.cssContainingText('span.dx-field-item-label-text', 'Measurement Units'));
    submitBydateAndTimeLabel = browser.element.all(by.css('.dx-field-item-label-text')).get(3);
    submitByDateAndTimeInput = browser.element(by.css("input[id$='_dueDate']"));
    estimateNameMandatoryMark = browser.element.all(by.css('.dx-field-item-required-mark')).get(0);
    estimateIDMandatoryMark = browser.element.all(by.css('.dx-field-item-required-mark')).get(1);
    estimatorNameMandatoryMark = browser.element.all(by.css('.dx-field-item-required-mark')).get(2);
    estimateNameValidationMessage = browser.element.all(by.css('.dx-validationsummary-item-content')).get(0);
    estimateIDValidationMessage = browser.element.all(by.css('.dx-validationsummary-item-content')).get(1);
    getAllLaborUnitsOptions(): ElementArrayFinder { return browser.element.all(by.css("div[class^='dx-item dx-list-item']")) };
    getAllMeasurementUnitsOptions(): ElementArrayFinder { return browser.element.all(by.css('div[class="dx-item dx-radiobutton"]')) }
    
    async getSelectedLaborUnit(): Promise<string> {
        return await this.selectedLaborUnit.getAttribute('value');
    }

    async cancelEstimate(): Promise<void> {
        await this.cancelEstimateButton.click();
        await browserWaitUntilInvisibilityOf(this.createEstimatePopup, 120000);
    }

    async selectLaborUnit(laborUnit: EstimateLaborUnits): Promise<void> {
        await this.clickLaborUnitsComboBox();
        await this.getAllLaborUnitsOptions().filter(async (laborUnitOptions) => {
            const laborUnitOption = await laborUnitOptions.getText();
            return laborUnitOption === laborUnit;
        }).first().click();
        await browserWaitUntilInvisibilityOf(this.getAllLaborUnitsOptions().last(), 120000);
    }

    async selectMeasurementUnit(measurementUnit: EstimateMeasurementUnits): Promise<void> {
        await this.measurementUnitsText.click();
        await this.getAllMeasurementUnitsOptions().filter(async (measurementUnitOptions) => {
            const measurementUnitOption = await measurementUnitOptions.getText();
            return measurementUnitOption === measurementUnit;
        }).first().click();
    }

    async clickLaborUnitsComboBox(): Promise<void> {
        await this.laborUnitsComboBox.click();
        await browserWaitUntilVisibilityOf(this.getAllLaborUnitsOptions().last(), 120000);
    }

    async isMcaaLaborUnitDisplayed(): Promise<boolean> {
        const laborUnits = [];

        const allLaborUnits = await this.getAllLaborUnitsOptions();
        const noOfLaborUnits = allLaborUnits.length;

        for (let laborUnitsIndex = 0; laborUnitsIndex < noOfLaborUnits; laborUnitsIndex++) {
            const laborUnit = await this.getAllLaborUnitsOptions().get(laborUnitsIndex).getText();
            laborUnits.push(laborUnit);
        }
        return laborUnits.includes('MCAA Labor') === true ? true : false;
    }

    async hasPageLoaded() {
        await browserWaitUntilVisibilityOf(this.estimateNameInput, 5000);
        await browser.sleep(100);
    }

    async selectMetricUnit(): Promise<void> {
        await this.metricUnitRadioButton.click();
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

    async saveEstimate(): Promise<void> {
        await this.saveEstimateButton.click();
        await browser.wait(ExpectedConditions.or(
            ExpectedConditions.urlIs(browser.baseUrl + '/drawings'),
            ExpectedConditions.urlIs(browser.baseUrl + '/estimate-setup/drawings')), 120000);
    }

    async saveEstimateAfterEdit(estimateName: string): Promise<void> {
        const estimatesPage = new EstimatesPage();
        await this.saveEstimateAfterEditButton.click();
        await browserWaitUntilElementIsClickable(estimatesPage.getEstimateMenuLinkElement(estimateName), 120000);
    }

    async getSubmitByDateAndTime():Promise<string>{
        return await this.submitBydateAndTimeLabel.getText();
    }

    async isEstimateNameMandatoryDisplayed(): Promise<boolean> {
        return this.estimateNameMandatoryMark.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isEstimateIDMandatoryDisplayed(): Promise<boolean> {
        return this.estimateIDMandatoryMark.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async isEstimatorNameMandatoryDisplayed(): Promise<boolean> {
        return this.estimatorNameMandatoryMark.isDisplayed().then(() => {
            return true;
        }, () => {
            return false;
        })
    }

    async saveCreateEstimateWithoutData(): Promise<void> {
        await this.estimateNameInput.click();
        await this.estimateNameInput.clear();
        await this.estimateIdInput.click();
        await this.estimateIdInput.clear();
        await this.saveEstimateButton.click();
        await browserWaitUntilVisibilityOf(this.createEstimatePopup, 1200);
        
    }

    async saveEditEstimateWithoutData(): Promise<void> {
        await this.estimateNameInput.click();
        await this.estimateNameInput.clear();
        await this.estimateIdInput.click();
        await this.estimateIdInput.clear();
        await this.saveEstimateAfterEditButton.click();
        await browserWaitUntilVisibilityOf(this.createEstimatePopup, 1200);
        
    }

    async saveDuplicateEstimateWithoutData(): Promise<void> {
        await this.estimateNameInput.click();
        await this.estimateNameInput.clear();
        await this.estimateIdInput.click();
        await this.estimateIdInput.clear();
        await this.duplicateEstimateButton.click();
        await browserWaitUntilVisibilityOf(this.createEstimatePopup, 1200);
        
    }

    async switchToCancelEstimate(): Promise<void> {
        await this.submitByDateAndTimeInput.click();
        await this.submitByDateAndTimeInput.clear();
        await this.submitByDateAndTimeInput.sendKeys(protractor.Key.TAB);
    }

    async cancelDuplicateEstimate(): Promise<void> {
        await this.cancelDuplicateEstimateButton.click();
        await browserWaitUntilInvisibilityOf(this.createEstimatePopup, 120000);
    }
}

