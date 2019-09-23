import { browser, by, element, $, $$, ElementArrayFinder } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';
import { CreateEstimatePage } from '../estimates/createEstimate.page';


 
export class AllEstimatesPage {
    

    
    createEstimateButton = element(by.id('estimate-create-button'));
    filterEstimatesTextbox = element(by.id('estimate-filter-box')).element(by.css('[class="dx-texteditor-input"]'));
    elipsisIcon = element.all(by.id('dropdownMenuLink'));
    deleteButton = element.all(by.id('deleteEstimateKebabMenu'));
    areYouSureDeleteButton = element(by.css('[aria-label="Delete"]'));
    //areYouSureDeleteButton = element(by.css('[class="dx-button dx-button-normal dx-button-mode-contained dx-widget modal-delete-button dx-button-has-text dx-dialog-button"]'));
    //areYouSureDeleteButton = element(by.css('[aria-label="Delete"]')).element(by.css('[class="dx-button-content"]')).element(by.css('[class="dx-button-text"]'));
    //areYouSureDeleteButton = element(by.css('[class="dx-button dx-button-normal dx-button-mode-contained dx-widget modal-delete-button dx-button-has-text dx-dialog-button"]')).element(by.css('[class="dx-button-text"]'));
    //areYouSureDeleteButton = element(by.css('[class="dx-button-content"]')).element(by.css('[class="dx-button-text"]'));
    //areYouSureDeleteButton = element(by.css('[class="dx-button-content"]'));
    //areYouSureDeleteButton = element(by.css('[class="dx-button-text"]'));
    //areYouSureDeleteButton = element(by.cssContainingText('.dx-button-text', 'Delete' ));
    //areYouSureDeleteButton = element(by.buttonText('Delete' ));
    //areYouSureDeleteButton = element(by.css('[class="dx-overlay-content dx-popup-normal dx-popup-draggable dx-resizable dx-popup-inherit-height"]')).element(by.css('[class="dx-button-text"]'));
    //areYouSureDeleteButton = element(by.css('[class="dx-button dx-button-normal dx-button-mode-contained dx-widget modal-delete-button dx-button-has-text dx-dialog-button"]'));
    //areYouSureDeleteButton = element.all(by.css('[aria-label="Delete"]')).get(0);
    
    allDrawingNames = element.all(by.css('[data-test="estimate-name"]'));
    editButton = element(by.css('[data-test="estimate-edit"]'));
    //acceptCookieForTermsOfService = element.all(by.css('[class="btn btn-primary"]')).get(0); // dev
    acceptCookieForTermsOfService = element(by.css('[class="btn btn-primary"]'));
    
        

    static timeout = 10000;

    

    public async clickCreateEstimateButton(): Promise<any> {        
 
        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.createEstimateButton);
         
        return await this.createEstimateButton.click();

    };

    public async enterTextInfilterEstimatesTextbox(text): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.filterEstimatesTextbox);

        await this.filterEstimatesTextbox.clear();
        await this.filterEstimatesTextbox.sendKeys(text);

    };

    public async clickElipsisIcon(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.elipsisIcon);

        await this.elipsisIcon.first().click();

    };

    public async clickDeleteButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.deleteButton);

        await this.deleteButton.first().click();

    };

    public async clickAreYouSureDeleteButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.areYouSureDeleteButton);

        await this.areYouSureDeleteButton.click();

    };

    public async returnCountOfAllDrawingNames(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        //await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.allDrawingNames);
        await browserWaitHelper.browserWaitUntilInvisibilityOf(AllEstimatesPage.timeout, this.allDrawingNames);

        return await this.allDrawingNames.count();
        
    };

    public async clickEditButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.editButton);

        await this.editButton.click();

    };

    public async clickAcceptCookieForTermsOfService(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();

        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.acceptCookieForTermsOfService);

        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');

        await this.acceptCookieForTermsOfService.click();

    };
 
}; // end AllEstimatesPage