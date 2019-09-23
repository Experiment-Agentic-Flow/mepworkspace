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

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.createYourFirstEstimatePageButton);

        await this.createYourFirstEstimatePageButton.click();

    };

    public async sendKeysOneCharAtATime(estimateName, element): Promise<any> {

        await browser.sleep(100);

        for (let i = 0; i < estimateName.length; i++) {
            //await browser.sleep(10);
            await element.sendKeys(estimateName.charAt(i));
        };

    };

    public async enterNameInEstimateNameTextbox(estimateName): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.estimateNameTextbox);

        await this.estimateNameTextbox.clear();

        //await this.estimateNameTextbox.sendKeys(estimateName);
        await this.sendKeysOneCharAtATime(estimateName, this.estimateNameTextbox);

    };

    public async enterEstimateIdInEstimateIDTextbox(estimateId): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.estimateIDTextbox);

        await this.estimateIDTextbox.clear();

        //await this.estimateIDTextbox.sendKeys(estimateId);
        await this.sendKeysOneCharAtATime(estimateId, this.estimateIDTextbox);

    };

    public async clickBidDateTimeCalendarIcon(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.bidDateTimeCalendarIcon);

        await this.bidDateTimeCalendarIcon.click();
        
    };

    public async clickTodayButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.todayButton);

        await this.todayButton.click();

    };

    public async clickDoneButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.doneButton);

        await this.doneButton.click();

    };

    public async clickUsCustomaryUnitsRadioButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.usCustomaryUnitsRadioButton);

        await this.usCustomaryUnitsRadioButton.click();

    };

    public async clickMetricUnitsRadioButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.metricUnitsRadioButton);

        await this.metricUnitsRadioButton.click();

    };

    public async clickCreateEstimateButtonOnPopup(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.createEstimateButtonOnPopup);

        await this.createEstimateButtonOnPopup.click();
        
    };

    public async returnDateTimeValue(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.dateTimeValue);

        return await this.dateTimeValue.getText();
    };

    public async clickCreateEstimateButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();

        await browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.createEstimateButton);

        await this.createEstimateButton.click();

    };
 
}; // end CreateEstimatePage