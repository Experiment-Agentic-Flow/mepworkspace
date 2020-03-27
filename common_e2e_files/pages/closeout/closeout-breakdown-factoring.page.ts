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
    globalFactorTextBox2 = element(by.css('[class="dx-texteditor-container"]')).element(by.css('[class="dx-texteditor-input-container"]')).element(by.css('[class="dx-texteditor-input"]'));
    totalGlobalHours = element(by.css('[data-test-field="totalGlobalHours"]'));

    // Other
    openSpaceOnPage = element(by.css('[class="breakdown-sidebar"]'));
    

        
    static timeout = 15000;



    public async returnDefiningBreakdownsText(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.definingBreakdownsText);

        let result = await this.definingBreakdownsText.getText();

        return result;

    };

    public async clickAddABreakdownButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.addABreakdownButton);

        await this.addABreakdownButton.click();

    };

    public async clickBreakdownDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.breakdownDropdown);

        await this.breakdownDropdown.click();

    };

    public async selectSystemBreakdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.systemBreakdown);

        await this.systemBreakdown.click();

    };

    public async returnSystemBreakdownText(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.systemBreakdownText);

        let result = await this.systemBreakdownText.getText();

        return result;

    };

    public async selectDrawingBreakdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.drawingBreakdown);

        await this.drawingBreakdown.click();

    };

    public async returnDrawingBreakdownText(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.drawingBreakdownText);

        let result = await this.drawingBreakdownText.getText();

        return result;

    };

    public async clickDeleteBreakdownTrashCanButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.deleteBreakdownTrashCanButton);

        await this.deleteBreakdownTrashCanButton.click();

    };

    public async clickRemoveBreakdownConfirmationButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.removeBreakdownConfirmationButton);

        await this.removeBreakdownConfirmationButton.click();

    };
    
    public async returnIsSystemBreakdownTextPresent(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilInvisibilityOf(CloseoutBreakdownFactoringPage.timeout, this.systemBreakdownText);

        let result = await this.systemBreakdownText.isPresent();

        return result;

    };

    public async returnIsDrawingBreakdownTextPresent(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilInvisibilityOf(CloseoutBreakdownFactoringPage.timeout, this.drawingBreakdownText);

        let result = await this.drawingBreakdownText.isPresent();

        return result;

    };

    public async enterValueInGlobalFactorTextBox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.globalFactorTextBox);

        await this.globalFactorTextBox.click();

        await this.globalFactorTextBox2.sendKeys(value);

    };

    public async returnTotalGlobalHours(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.totalGlobalHours);

        let result = await this.totalGlobalHours.getText();

        return result;

    };

    public async clickOpenSpaceOnPage(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.openSpaceOnPage);

        await this.openSpaceOnPage.click();

    };

    public async clickSwitchBreakdownButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.switchBreakdownButton);

        await this.switchBreakdownButton.click();

    };
 
}; // end CloseoutBreakdownFactoringPage