import { browser, by, ElementArrayFinder } from 'protractor';
import { browserWaitUntilUrlIs, browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf, browserWaitUntilElementIsClickable } from '../../common/utils/browser-wait-helper.util';
import { EstimatesPage } from './estimates.page';
import { CreateEstimatePage } from 'common_e2e_files/pages/estimates/createEstimate.page';


export class CreateEstimatePopUpPage {
    estimateNameInput = browser.element(by.css('[name="name"]'));
    saveEstimateButton = browser.element(by.cssContainingText('span.dx-button-text', 'Create estimate'));
    saveEstimateAfterEditButton = browser.element(by.cssContainingText('span.dx-button-text', 'Save estimate'));
    createEstimatePopup = browser.element(by.xpath('//div[@class="dx-toolbar dx-widget dx-visibility-change-handler dx-collection dx-popup-title"][@role="toolbar"]'));
    createEstimateForm = browser.element(by.id('formEstimate'));
    selectedLaborUnit = this.createEstimateForm.element(by.css('div[class^="dx-selectbox dx-textbox dx-texteditor dx-dropdowneditor-button-visible"]')).element(by.css('input[name="laborUnits"]'));
    imperialUnitRadioButton = browser.element.all(by.className('dx-radiobutton-icon')).first();
    metricUnitRadioButton = browser.element.all(by.className('dx-radiobutton-icon')).last();
    mcaaLaborUnit = browser.element(by.id(''));
    laborUnitsComboBox = browser.element(by.css("div[class^='dx-selectbox dx-textbox dx-texteditor dx-dropdowneditor']"));
    cancelEstimateButton = browser.element(by.id('btnCancelNewEstimate'));
    getAllLaborUnitsOptions(): ElementArrayFinder { return browser.element.all(by.css("div[class^='dx-item dx-list-item']")) };

    async getSelectedLaborUnit(): Promise<string> {
        return await this.selectedLaborUnit.getAttribute('value');
    }

    async cancelEstimate(): Promise<void> {
        await this.cancelEstimateButton.click();
        await browserWaitUntilInvisibilityOf(this.createEstimatePopup, 120000);
    }

    async selectLaborUnit(laborUnit: string): Promise<void> {
        await this.clickLaborUnitsComboBox();
        await this.getAllLaborUnitsOptions().filter((laborUnitOptions)=>{
            return laborUnitOptions.getText().then((laborUnitOption)=>{
                return laborUnitOption === laborUnit;
            })
        }).first().click();
        await browserWaitUntilInvisibilityOf(this.getAllLaborUnitsOptions().last(), 120000);
    }

    async clickLaborUnitsComboBox(): Promise<void> {
        await this.laborUnitsComboBox.click();
        await browserWaitUntilVisibilityOf(this.getAllLaborUnitsOptions().last(),120000);
    }

    async isMcaaLaborUnitDisplayed(): Promise<boolean> {
        const laborUnits= [];

        const allLaborUnits = await this.getAllLaborUnitsOptions();
        const noOfLaborUnits = allLaborUnits.length;

        for(let laborUnitsIndex = 0; laborUnitsIndex < noOfLaborUnits; laborUnitsIndex++){
            const laborUnit = await this.getAllLaborUnitsOptions().get(laborUnitsIndex).getText(); 
            laborUnits.push(laborUnit);
        }
        return laborUnits.includes('MCAA Labor') === true ? true : false;
    }

    async selectMCAALaborUnit(): Promise<void> {
        await this.mcaaLaborUnit.click();
        await browserWaitUntilInvisibilityOf(this.getAllLaborUnitsOptions().last(),120000);
    }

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

    async saveEstimateAfterEdit(estimateName : string) {
        const estimatesPage = new EstimatesPage();
        await this.saveEstimateAfterEditButton.click();
        await browserWaitUntilElementIsClickable(estimatesPage.getEstimateMenuLinkElement(estimateName), 120000);
    }
}

