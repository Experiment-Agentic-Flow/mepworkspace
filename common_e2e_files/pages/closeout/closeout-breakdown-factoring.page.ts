import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class CloseoutBreakdownFactoringPage {   

    
    
    // text    
    definingBreakdownsText = element(by.css('[class="breakdown-header"]'));    
    systemBreakdownText = element(by.css('[class="system-breakdown"]')).element(by.tagName('h4'));
    drawingBreakdownText =  element(by.css('[class="drawing-breakdown"]')).element(by.tagName('h4'));

    // Buttons
    addABreakdownButton = element(by.id('btnAddBreakdown'));
    deleteBreakdownTrashCanButton = element(by.id('deleteBreakdownImage'));
    removeBreakdownConfirmationButton = element(by.id('btnRemoveBreakdown'));
    switchBreakdownButton = element(by.id('btnSwitchBreakdown'));

    // Dropdowns
    breakdownDropdown = element(by.css('[class="dx-dropdowneditor-icon"]'));

    // Breakdown list
    systemBreakdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(0);
    drawingBreakdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(1);

    // Global Factor section
    globalFactorTextBox = element(by.css('[data-test-field="globalFactor"]'));
    totalGlobalHours = element(by.css('[data-test-field="totalGlobalHours"]'));

    // Other
    openSpaceOnPage = element(by.css('[class="breakdown-sidebar"]'));
    

        
    static timeout = 15000;



    public async returnDefiningBreakdownsText(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.definingBreakdownsText);

        return await this.definingBreakdownsText.getText();

    };

    public async clickAddABreakdownButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.addABreakdownButton);

        await this.addABreakdownButton.click();

    };

    public async clickBreakdownDropdown(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.breakdownDropdown);

        await this.breakdownDropdown.click();

    };

    public async selectSystemBreakdown(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.systemBreakdown);

        await this.systemBreakdown.click();

    };

    public async returnSystemBreakdownText(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.systemBreakdownText);

        return await this.systemBreakdownText.getText();

    };

    public async selectDrawingBreakdown(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.drawingBreakdown);

        await this.drawingBreakdown.click();

    };

    public async returnDrawingBreakdownText(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.drawingBreakdownText);

        return await this.drawingBreakdownText.getText();

    };

    public async clickDeleteBreakdownTrashCanButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.deleteBreakdownTrashCanButton);

        await this.deleteBreakdownTrashCanButton.click();

    };

    public async clickRemoveBreakdownConfirmationButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.removeBreakdownConfirmationButton);

        await this.removeBreakdownConfirmationButton.click();

    };
    
    public async returnIsSystemBreakdownTextPresent(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        //await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.systemBreakdownText);
        await browserWaitHelper.browserWaitUntilInvisibilityOf(CloseoutBreakdownFactoringPage.timeout, this.systemBreakdownText);

        return await this.systemBreakdownText.isPresent();

    };

    public async returnIsDrawingBreakdownTextPresent(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        //await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.drawingBreakdownText);
        await browserWaitHelper.browserWaitUntilInvisibilityOf(CloseoutBreakdownFactoringPage.timeout, this.drawingBreakdownText);

        return await this.drawingBreakdownText.isPresent();

    };

    public async enterValueInGlobalFactorTextBox(value): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.globalFactorTextBox);
        
        await browser.actions()
            .doubleClick(this.globalFactorTextBox)
            .sendKeys(value)
            .perform();

    };

    public async returnTotalGlobalHours(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.totalGlobalHours);

        return await this.totalGlobalHours.getText();

    };

    public async clickOpenSpaceOnPage(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.openSpaceOnPage);

        await this.openSpaceOnPage.click();

    };

    public async clickSwitchBreakdownButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.switchBreakdownButton);

        await this.switchBreakdownButton.click();

    };
 
}; // end CloseoutBreakdownFactoringPage