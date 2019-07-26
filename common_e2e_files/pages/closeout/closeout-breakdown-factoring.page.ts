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

    // Dropdowns
    breakdownDropdown = element(by.css('[class="dx-dropdowneditor-icon"]'));

    // Breakdown list
    systemBreakdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(0);
    drawingBreakdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(1);
    

        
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
        browserWaitHelper.browserWaitUntilInvisibilityOf(CloseoutBreakdownFactoringPage.timeout, this.systemBreakdownText);

        return this.systemBreakdownText.isPresent();

    };

    public returnIsDrawingBreakdownTextPresent(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilInvisibilityOf(CloseoutBreakdownFactoringPage.timeout, this.drawingBreakdownText);

        return this.drawingBreakdownText.isPresent();

    };
 
}; // end CloseoutBreakdownFactoringPage