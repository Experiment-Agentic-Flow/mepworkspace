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
    

        
    static timeout = 5000;



    public returnDefiningBreakdownsText(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.definingBreakdownsText);

        return this.definingBreakdownsText.getText();

    };

    public clickAddABreakdownButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.addABreakdownButton);

        this.addABreakdownButton.click();

    };

    public clickBreakdownDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.breakdownDropdown);

        this.breakdownDropdown.click();

    };

    public selectSystemBreakdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.systemBreakdown);

        this.systemBreakdown.click();

    };

    public returnSystemBreakdownText(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.systemBreakdownText);

        return this.systemBreakdownText.getText();

    };

    public selectDrawingBreakdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.drawingBreakdown);

        this.drawingBreakdown.click();

    };

    public returnDrawingBreakdownText(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.drawingBreakdownText);

        return this.drawingBreakdownText.getText();

    };

    public clickDeleteBreakdownTrashCanButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.deleteBreakdownTrashCanButton);

        this.deleteBreakdownTrashCanButton.click();

    };

    public clickRemoveBreakdownConfirmationButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.removeBreakdownConfirmationButton);

        this.removeBreakdownConfirmationButton.click();

    };
    
    public returnIsSystemBreakdownTextPresent(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.systemBreakdownText);

        return this.systemBreakdownText.isPresent();

    };

    public returnIsDrawingBreakdownTextPresent(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.drawingBreakdownText);

        return this.drawingBreakdownText.isPresent();

    };

    public enterValueInGlobalFactorTextBox(value): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.globalFactorTextBox);
        
        browser.actions()
            .doubleClick(this.globalFactorTextBox)
            .sendKeys(value)
            .perform();

    };

    public returnTotalGlobalHours(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.totalGlobalHours);

        return this.totalGlobalHours.getText();

    };

    public clickOpenSpaceOnPage(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.openSpaceOnPage);

        this.openSpaceOnPage.click();

    };

    public clickSwitchBreakdownButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(CloseoutBreakdownFactoringPage.timeout, this.switchBreakdownButton);

        this.switchBreakdownButton.click();

    };
 
}; // end CloseoutBreakdownFactoringPage