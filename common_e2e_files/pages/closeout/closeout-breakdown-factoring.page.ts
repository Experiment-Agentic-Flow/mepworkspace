import { browser, by, element, $, $$, protractor } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class CloseoutBreakdownFactoringPage {   

    
    
    // text    
    definingBreakdownsText = element(by.css('[class="breakdown-header"]'));    
    systemBreakdownText = element.all(by.tagName('h4')).get(1);
    drawingBreakdownText = element.all(by.tagName('h4')).get(1);

    // Buttons
    addABreakdownButton = element(by.id('btnAddBreakdown'));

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
 
}; // end CloseoutBreakdownFactoringPage