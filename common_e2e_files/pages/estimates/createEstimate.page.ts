import { by, element } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';
 
export class CreateEstimatePage {
    
    createYourFirstEstimatePageButton = element(by.css('[aria-label="Create your first estimate"]'));
    createEstimateButton = element(by.id('estimate-create-button'));    
    estimateNameTextbox = element(by.css('[name="name"]'));
    estimateIDTextbox = element(by.css('[name="estimateid"]'));
    bidDateTimeCalendarIcon = element(by.css('[class="dx-dropdowneditor-icon"]'));
    todayButton = element(by.css('[aria-label="Today"]'));
    doneButton = element(by.css('[aria-label="Done"]'));
    usCustomaryUnitsRadioButton = element(by.cssContainingText('[class="dx-item-content"]','US customary units (feet, inches)'));
    metricUnitsRadioButton = element(by.cssContainingText('[class="dx-item-content"]','Metric (centimeters, meters)'));
    createEstimateButtonOnPopup = element(by.id('btnCreateNewEstimate'));
    dateTimeValue = element(by.css('[class="dx-texteditor-container"]'));
    
    static timeout = 60000;
    
    public async clickCreateYourFirstEstimatePageButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.createYourFirstEstimatePageButton);

        await this.createYourFirstEstimatePageButton.click();

    };

    public async enterNameInEstimateNameTextbox(estimateName): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.estimateNameTextbox);

        await this.estimateNameTextbox.click();
        await this.estimateNameTextbox.clear();
        await this.estimateNameTextbox.sendKeys(estimateName);

    };

    public async enterEstimateIdInEstimateIDTextbox(estimateId): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.estimateIDTextbox);

        await this.estimateIDTextbox.click();
        await this.estimateIDTextbox.clear();
        await this.estimateIDTextbox.sendkeys(estimateId);

    };

    public async clickBidDateTimeCalendarIcon(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.bidDateTimeCalendarIcon);

        await this.bidDateTimeCalendarIcon.click();
        
    };

    public async clickTodayButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.todayButton);

        await this.todayButton.click();

    };

    public async clickDoneButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.doneButton);

        await this.doneButton.click();

    };

    public async clickUsCustomaryUnitsRadioButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.usCustomaryUnitsRadioButton);

        await this.usCustomaryUnitsRadioButton.click();

    };

    public async clickMetricUnitsRadioButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.metricUnitsRadioButton);

        await this.metricUnitsRadioButton.click();

    };

    public async clickCreateEstimateButtonOnPopup(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.createEstimateButtonOnPopup);

        await this.createEstimateButtonOnPopup.click();
        
    };

    public async returnDateTimeValue(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.dateTimeValue);
 
        let results = await this.dateTimeValue.getText();

        return results;
        
    };

    public async clickCreateEstimateButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();

        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.createEstimateButton);

        await this.createEstimateButton.click();

    };
 
}; // end CreateEstimatePage