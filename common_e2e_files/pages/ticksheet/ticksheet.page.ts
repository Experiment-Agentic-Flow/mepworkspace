import { browser, by, element, $, $$ } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class TicksheetPage {   

    

    // buttons
    startTakeoffButton = element(by.id('btnAddItem'));
    endTakeoffButton = element(by.id('btnSaveData'));
    nextSummaryButton = element(by.id('btnNavigateSummary'));

    // Picklist
    picklistDropdown = element(by.id('groupedSystemsSelectBox')).element(by.css('[class="fas fa-caret-down fa-lg"]'));
    copperTypeL955SolderedPicklistDropdown = element(by.css('[title="Copper, Type L, 95/5 Soldered-Chilled Water (Return)"]'));

    // Item Description
    itemDescriptionsDropdown = element(by.css('[bindlabel="itemName"]')).element(by.css('[class="ng-arrow-wrapper"]'));
    elbowPC60790ElbowPxPItemDescriptionDropdown = element.all(by.css('[class="ng-option ng-option-child"]')).get(0);
    elbow90790ElbowCxCItemDescriptionDropdown = element.all(by.css('[class="ng-option ng-option-child"]')).get(1);
    
    // Size
    sizeDropdown = element(by.css('[class="editable-cell dx-datagrid-validator dx-validator dx-visibility-change-handler dx-editor-cell dx-datagrid-invalid dx-cell-modified"]'));
    oneAndOneFourthSizeDropdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(7);
    
    // Quantity
    quantityTextbox = element.all(by.css('[aria-colindex="4"]')).get(1);

    // Checkbox
    checkbox = element(by.css('[class="fas fa-check"]'));

    

    static timeout = 5000;


    
    public clickStartTakeoffButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.startTakeoffButton);

        this.startTakeoffButton.click();

    };

    public clickPicklistDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.picklistDropdown);

        this.picklistDropdown.click();

    };

    public selectCopperTypeL955SolderedPicklistDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.copperTypeL955SolderedPicklistDropdown);

        this.copperTypeL955SolderedPicklistDropdown.click();

    };

    public clickItemDescriptionsDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.itemDescriptionsDropdown);

        this.itemDescriptionsDropdown.click();

    };

    public selectElbowPC60790ElbowPxPItemDescriptionDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.elbowPC60790ElbowPxPItemDescriptionDropdown);

        this.elbowPC60790ElbowPxPItemDescriptionDropdown.click();

    };

    public clickSizeDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.sizeDropdown);

        this.sizeDropdown.click();

    };

    public selectOneAndOneFourthSizeDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.oneAndOneFourthSizeDropdown);

        this.oneAndOneFourthSizeDropdown.click();

    };

    public enterValueInQuantityTextbox(value): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.quantityTextbox);
        
        browser.actions()
            .doubleClick(this.quantityTextbox)
            .sendKeys(value)
            .perform();

    };

    public clickCheckbox(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.checkbox);

        this.checkbox.click();

    };

    public clickEndTakeoffButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.endTakeoffButton);

        this.endTakeoffButton.click();

    };

    public selectElbow90790ElbowCxCItemDescriptionDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.elbow90790ElbowCxCItemDescriptionDropdown);

        this.elbow90790ElbowCxCItemDescriptionDropdown.click();

    };

    public clickNextSummaryButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.nextSummaryButton);

        this.nextSummaryButton.click();

    };
 
}; // end TicksheetPage