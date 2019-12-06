import { browser, by, element, $, $$ } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class CreateEstimatePage {
    

    
    createYourFirstEstimatePageButton = element(by.css('[aria-label="Create your first estimate"]'));
    createEstimateButton = element(by.id('estimate-create-button')).element(by.css('[class="btn btn-primary"]'));
    estimateNameTextbox = element(by.css('[name="name"]'));
    estimateIDTextbox = element(by.css('[name="estimateid"]'));
    bidDateTimeCalendarIcon = element(by.css('[class="dx-dropdowneditor-icon"]'));
    todayButton = element(by.css('[aria-label="Today"]'));
    doneButton = element(by.css('[aria-label="Done"]'));
    usCustomaryUnitsRadioButton = element(by.cssContainingText('[class="dx-item-content"]','US customary units (feet, inches)'));
    metricUnitsRadioButton = element(by.cssContainingText('[class="dx-item-content"]','Metric (centimeters, meters)'));
    createEstimateButtonOnPopup = element(by.id('btnCreateNewEstimate'));
    dateTimeValue = element(by.css('[class="dx-texteditor-container"]'));
    

    
    static timeout = 10000;


    
    public async clickCreateYourFirstEstimatePageButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.createYourFirstEstimatePageButton);

        await this.createYourFirstEstimatePageButton.click();
        await browser.sleep(5000);

    };

    public async sendKeysOneCharAtATime(estimateName, element): Promise<any> {

        await browser.sleep(100);

        for (let i = 0; i < estimateName.length; i++) {

            await element.sendKeys(estimateName.charAt(i));

        };

    };

    public async enterNameInEstimateNameTextbox(estimateName): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.estimateNameTextbox);

        await this.estimateNameTextbox.clear();
        //await browser.sleep(5000);

        await this.sendKeysOneCharAtATime(estimateName, this.estimateNameTextbox);
        //await browser.sleep(5000);

    };

    public async enterEstimateIdInEstimateIDTextbox(estimateId): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.estimateIDTextbox);

        await this.estimateIDTextbox.clear();
        //await browser.sleep(5000);

        await this.sendKeysOneCharAtATime(estimateId, this.estimateIDTextbox);
        //await browser.sleep(5000);

    };

    public async clickBidDateTimeCalendarIcon(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.bidDateTimeCalendarIcon);

        await this.bidDateTimeCalendarIcon.click();
        await browser.sleep(5000);
        
    };

    public async clickTodayButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.todayButton);

        await this.todayButton.click();
        await browser.sleep(5000);

    };

    public async clickDoneButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.doneButton);

        await this.doneButton.click();
        await browser.sleep(5000);

    };

    public async clickUsCustomaryUnitsRadioButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.usCustomaryUnitsRadioButton);

        await this.usCustomaryUnitsRadioButton.click();
        //await browser.sleep(5000);

    };

    public async clickMetricUnitsRadioButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.metricUnitsRadioButton);

        await this.metricUnitsRadioButton.click();
        await browser.sleep(5000);

    };

    public async clickCreateEstimateButtonOnPopup(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.createEstimateButtonOnPopup);

        await this.createEstimateButtonOnPopup.click();
        //await browser.sleep(5000);
        
    };

    public async returnDateTimeValue(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.dateTimeValue);

        return await this.dateTimeValue.getText();
    };

    public async clickCreateEstimateButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();

        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.createEstimateButton);

        await this.createEstimateButton.click();
        //await browser.sleep(5000);

    };
 
}; // end CreateEstimatePage