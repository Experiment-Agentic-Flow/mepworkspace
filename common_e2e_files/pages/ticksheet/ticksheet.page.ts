import { browser, by, element, $, $$ } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class TicksheetPage {   

    

    // buttons
    startTakeoffButton = element(by.id('btnAddItem'));
    endTakeoffButton = element(by.id('btnSaveData'));
    nextSummaryButton = element(by.id('btnNavigateSummary'));

    // Picklist
    picklistDropdown = element(by.id('groupedSystemsSelectBox')).element(by.css('[class="fas fa-caret-down fa-lg"]'));
    copperTypeL955SolderedPicklistDropdown = element(by.css('[title="Copper, Type L, 95/5 Solder-Chilled Water (Return)"]'));
    castIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown = element(by.css('[title="Cast Iron, DWV, Class 100, No-Hub-Sanitary Waste, Under Ground"]'));

    // Item Description
    itemDescriptionsDropdown = element(by.css('[bindlabel="itemName"]')).element(by.css('[class="ng-arrow-wrapper"]'));    
    cap619AirChamberFittingX6ItemDescriptionDropdown = element.all(by.css('[class="ng-option ng-option-child ng-option-marked"]')).get(0);
    cap617TubeCapCItemDescriptionDropdown = element.all(by.css('[class="ng-option ng-option-child"]')).get(0);
    sixteenthBendItemDescriptionDropdown = element.all(by.css('[class="ng-option ng-option-child"]')).get(0);
    
    // Size
    sizeDropdown = element(by.css('[class="editable-cell dx-datagrid-validator dx-validator dx-visibility-change-handler dx-editor-cell dx-datagrid-invalid dx-cell-modified"]'));
    oneAndOneFourthSizeDropdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(7);
    oneHalfFor619AirChamberFittingX6SizeDropdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(0);
    oneAndOneHalfForSixteenthBendSizeDropdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(0);
    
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

    public clickNextSummaryButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.nextSummaryButton);

        this.nextSummaryButton.click();

    };

    public selectCap619AirChamberFittingX6ItemDescriptionDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.cap619AirChamberFittingX6ItemDescriptionDropdown);

        this.cap619AirChamberFittingX6ItemDescriptionDropdown.click();

    };

    public selectCap617TubeCapCItemDescriptionDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.cap617TubeCapCItemDescriptionDropdown);

        this.cap617TubeCapCItemDescriptionDropdown.click();

    };

    public selectOneHalfFor619AirChamberFittingX6SizeDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.oneHalfFor619AirChamberFittingX6SizeDropdown);

        this.oneHalfFor619AirChamberFittingX6SizeDropdown.click();

    };

    public selectCastIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.castIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown);

        this.castIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown.click();

    };

    public selectSixteenthBendItemDescriptionDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.sixteenthBendItemDescriptionDropdown);

        this.sixteenthBendItemDescriptionDropdown.click();

    };

    public selectOneAndOneHalfForSixteenthBendSizeDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.oneAndOneHalfForSixteenthBendSizeDropdown);

        this.oneAndOneHalfForSixteenthBendSizeDropdown.click();

    };
 
}; // end TicksheetPage