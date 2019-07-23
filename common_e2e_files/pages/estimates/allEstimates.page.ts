import { browser, by, element, $, $$, ElementArrayFinder } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class AllEstimatesPage {
    

    
    createEstimateButton = element(by.id('estimate-create-button'));
    filterEstimatesTextbox = element(by.id('estimate-filter-box')).element(by.css('[class="dx-texteditor-input"]'));
    elipsisIcon = element.all(by.id('dropdownMenuLink'));
    deleteButton = element.all(by.css('[data-test="estimate-delete"]'));
    areYouSureDeleteButton = element(by.css('[aria-label="Delete"]'));
    allDrawingNames = element.all(by.css('[data-test="estimate-name"]'));
    editButton = element(by.css('[data-test="estimate-edit"]'));
    acceptCookieForTermsOfService = element.all(by.css('[class="btn btn-default"]')).get(0);
    xForOnboardingAssistant = element(by.css('[class="recommendation-close"]'));

        

    static timeout = 5000;

    

    public clickCreateEstimateButton(): any {        
 
        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.createEstimateButton);
         
        return this.createEstimateButton.click();

    };

    public enterTextInfilterEstimatesTextbox(text): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.filterEstimatesTextbox);

        this.filterEstimatesTextbox.clear();
        this.filterEstimatesTextbox.sendKeys(text);

    };

    public clickElipsisIcon(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.elipsisIcon);

        this.elipsisIcon.first().click();

    };

    public clickDeleteButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.deleteButton);

        this.deleteButton.first().click();
    };

    public clickAreYouSureDeleteButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.areYouSureDeleteButton);

        this.areYouSureDeleteButton.click();

    };

    public returnCountOfAllDrawingNames(): any {

        return this.allDrawingNames.count();
        
    };

    public clickEditButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.editButton);

        this.editButton.click();

    };

    public clickAcceptCookieForTermsOfService(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.acceptCookieForTermsOfService);

        this.acceptCookieForTermsOfService.click();

    };

    public clickXForOnboardingAssistant(): any {

        //let browserWaitHelper = new BrowserWaitHelper();
        //browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.xForOnboardingAssistant);

       // this.xForOnboardingAssistant.click();

    };
 
}; // end AllEstimatesPage