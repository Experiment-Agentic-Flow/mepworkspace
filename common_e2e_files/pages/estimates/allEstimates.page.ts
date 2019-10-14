import { browser, by, element, $, $$, ElementArrayFinder } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';
import { CreateEstimatePage } from '../estimates/createEstimate.page';


 
export class AllEstimatesPage {
    

    
    createEstimateButton = element(by.id('estimate-create-button'));
    filterEstimatesTextbox = element(by.id('estimate-filter-box')).element(by.css('[class="dx-texteditor-input"]'));
    elipsisIcon = element.all(by.id('dropdownMenuLink'));
    deleteButton = element.all(by.id('deleteEstimateKebabMenu'));
    areYouSureDeleteButton = element(by.css('[aria-label="Delete"]'));    
    allDrawingNames = element.all(by.css('[data-test="estimate-name"]'));
    editButton = element(by.css('[data-test="estimate-edit"]'));
    acceptCookieForTermsOfService = element(by.css('[class="btn btn-primary"]'));
    
        

    static timeout = 10000;

    

    public async clickCreateEstimateButton(): Promise<any> {        
 
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.createEstimateButton);
         
        await this.createEstimateButton.click();
        await browser.sleep(5000);

    };

    public async enterTextInfilterEstimatesTextbox(text): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.filterEstimatesTextbox);

        await this.filterEstimatesTextbox.clear();
        await browser.sleep(5000);

        await this.filterEstimatesTextbox.sendKeys(text);
        await browser.sleep(5000);

    };

    public async clickElipsisIcon(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.elipsisIcon);

        await this.elipsisIcon.first().click();
        await browser.sleep(5000);

    };

    public async clickDeleteButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.deleteButton);

        await this.deleteButton.first().click();
        await browser.sleep(5000);

    };

    public async clickAreYouSureDeleteButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.areYouSureDeleteButton);

        await this.areYouSureDeleteButton.click();
        await browser.sleep(5000);

    };

    public async returnCountOfAllDrawingNames(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilInvisibilityOf(AllEstimatesPage.timeout, this.allDrawingNames);

        return await this.allDrawingNames.count();
        
    };

    public async clickEditButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.editButton);

        await this.editButton.click();
        await browser.sleep(5000);

    };

    public async clickAcceptCookieForTermsOfService(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();

        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.acceptCookieForTermsOfService);

        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');

        await this.acceptCookieForTermsOfService.click();
        await browser.sleep(5000);

    };

    public async returnAllDrawingNames(): Promise<any> {

        return await this.allDrawingNames;

    };
 
}; // end AllEstimatesPage