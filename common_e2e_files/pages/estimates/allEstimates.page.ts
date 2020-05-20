import { by, element } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';

export class AllEstimatesPage {
    
    createEstimateButton = element(by.id('estimate-create-button'));
    filterEstimatesTextbox = element(by.id('estimate-filter-box')).element(by.css('[class="dx-texteditor-input"]'));
    elipsisIcon = element.all(by.id('dropdownMenuLink'));
    deleteButton = element.all(by.id('deleteEstimateKebabMenu'));
    areYouSureDeleteButton = element(by.css('[aria-label="Delete"]'));    
    allDrawingNames = element.all(by.css('[data-test="estimate-name"]'));
    editButton = element(by.css('[data-test="estimate-edit"]'));
    acceptCookieForTermsOfService = element(by.css('[aria-label="Accept"]'));

    static timeout = 60000;

    public async clickCreateEstimateButton(): Promise<any> {        
 
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.createEstimateButton);
         
        await this.createEstimateButton.click();

    };

    public async enterTextInfilterEstimatesTextbox(text): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.filterEstimatesTextbox);

        await this.filterEstimatesTextbox.clear();

        await this.filterEstimatesTextbox.sendKeys(text);

    };

    public async clickElipsisIcon(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.elipsisIcon);

        await this.elipsisIcon.first().click();

    };

    public async clickDeleteButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.deleteButton);

        await this.deleteButton.first().click();

    };

    public async clickAreYouSureDeleteButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.areYouSureDeleteButton);

        await this.areYouSureDeleteButton.click();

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

    };

    public async clickAcceptCookieForTermsOfService(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();

        await browserWaitHelper.browserWaitUntilPresenceOf(AllEstimatesPage.timeout, this.acceptCookieForTermsOfService);

        await this.acceptCookieForTermsOfService.click();

    };

    public async returnAllDrawingNames(): Promise<any> {

        return await this.allDrawingNames;

    };
 
}; // end AllEstimatesPage