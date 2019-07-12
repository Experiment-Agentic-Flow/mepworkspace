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
    

    
    static timeout = 5000;


    
    public clickCreateYourFirstEstimatePageButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.createYourFirstEstimatePageButton);

        this.createYourFirstEstimatePageButton.click();
    };

    public enterNameInEstimateNameTextbox(estimateName): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.estimateNameTextbox);

        this.estimateNameTextbox.clear();
        this.estimateNameTextbox.sendKeys(estimateName);
    };

    public enterEstimateIdInEstimateIDTextbox(estimateId): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.estimateIDTextbox);

        this.estimateIDTextbox.clear();
        this.estimateIDTextbox.sendKeys(estimateId);

    };

    public clickBidDateTimeCalendarIcon(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.bidDateTimeCalendarIcon);

        this.bidDateTimeCalendarIcon.click();
        
    };

    public clickTodayButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.todayButton);

        this.todayButton.click();

    };

    public clickDoneButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.doneButton);

        this.doneButton.click();

    };

    public clickUsCustomaryUnitsRadioButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.usCustomaryUnitsRadioButton);

        this.usCustomaryUnitsRadioButton.click();

    };

    public clickMetricUnitsRadioButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.metricUnitsRadioButton);

        this.metricUnitsRadioButton.click();

    };

    public clickCreateEstimateButtonOnPopup(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.createEstimateButtonOnPopup);

        this.createEstimateButtonOnPopup.click();
        
    };

    public returnDateTimeValue(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.dateTimeValue);

        return this.dateTimeValue.getText();
    };

    public clickCreateEstimateButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CreateEstimatePage.timeout, this.createEstimateButton);

        this.createEstimateButton.click();

    };
 
}; // end CreateEstimatePage