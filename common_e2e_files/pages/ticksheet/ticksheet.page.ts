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
    //sixteenthBendItemDescriptionDropdown = element.all(by.css('[class="ng-option ng-option-child"]')).get(0);
    sixteenthBendItemDescriptionDropdown = element.all(by.css('[class="ng-option ng-option-child"]')).get(12);
    
    // Size
    sizeDropdown = element(by.css('[class="editable-cell dx-datagrid-validator dx-validator dx-visibility-change-handler dx-editor-cell dx-datagrid-invalid dx-cell-modified"]'));
    oneAndOneFourthSizeDropdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(7);
    oneHalfFor619AirChamberFittingX6SizeDropdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(0);
    oneAndOneHalfForSixteenthBendSizeDropdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(0);
    
    // Quantity
    //quantityTextbox = element.all(by.css('[aria-colindex="4"]')).get(1);
    //quantityTextbox = element.all(by.css('[aria-colindex="4"]')).get(0);
    //quantityTextbox = element.all(by.css('[aria-colindex="4"]')).get(2);
    //quantityTextbox = element(by.css('[class="quantity-delete-cell dx-template-wrapper"]'));
    //quantityTextbox = element.all(by.css('[class="editable-cell"]')).get(7);
    //quantityTextbox = element.all(by.css('[aria-colindex="4"]')).get(1).element(by.css('[class="quantity-delete-cell dx-template-wrapper"]'));
    //quantityTextbox = element.all(by.css('[aria-colindex="4"]')).get(0).element(by.css('[class="quantity-delete-cell dx-template-wrapper"]'));    
    quantityTextbox = element(by.css('[class="quantity-delete-cell dx-template-wrapper"]'));
    quantityTextbox2 = element(by.id('tbQuantity')).element(by.css('[class="dx-texteditor-input-container"]'));
   

    // Checkbox
    checkbox = element(by.css('[class="fas fa-check"]'));

    

    static timeout = 15000;


    
    public async clickStartTakeoffButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.startTakeoffButton);

        await this.startTakeoffButton.click();

    };

    public async clickPicklistDropdown(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.picklistDropdown);

        await this.picklistDropdown.click();

    };

    public async selectCopperTypeL955SolderedPicklistDropdown(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.copperTypeL955SolderedPicklistDropdown);

        await this.copperTypeL955SolderedPicklistDropdown.click();

    };

    public async clickItemDescriptionsDropdown(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.itemDescriptionsDropdown);

        await this.itemDescriptionsDropdown.click();

    };

    public async clickSizeDropdown(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.sizeDropdown);

        await this.sizeDropdown.click();

    };

    public async selectOneAndOneFourthSizeDropdown(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.oneAndOneFourthSizeDropdown);

        await this.oneAndOneFourthSizeDropdown.click();

    };

    public async clickInQuantityTextbox(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.quantityTextbox);
        
        //await this.quantityTextbox.click();
        //await this.quantityTextbox2.sendKeys(10);

        

    };

    public async enterValueInQuantityTextbox(value): Promise<any> {

        //this.clickInQuantityTextbox();

        //let browserWaitHelper = await new BrowserWaitHelper();
        //const browserWaitHelper = new BrowserWaitHelper();
        //await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.quantityTextbox2);
        
        await browser.actions()
            .doubleClick(this.quantityTextbox)
            //.click(this.quantityTextbox)
            .sendKeys(value)
            .perform();

            //await this.quantityTextbox2.sendKeys(value);

    };

    public async clickCheckbox(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.checkbox);

        await this.checkbox.click();

    };

    public async clickEndTakeoffButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.endTakeoffButton);

        await this.endTakeoffButton.click();

    };

    public async clickNextSummaryButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.nextSummaryButton);

        await this.nextSummaryButton.click();

    };

    public async selectCap619AirChamberFittingX6ItemDescriptionDropdown(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.cap619AirChamberFittingX6ItemDescriptionDropdown);

        await this.cap619AirChamberFittingX6ItemDescriptionDropdown.click();

    };

    public async selectCap617TubeCapCItemDescriptionDropdown(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.cap617TubeCapCItemDescriptionDropdown);

        await this.cap617TubeCapCItemDescriptionDropdown.click();

    };

    public async selectOneHalfFor619AirChamberFittingX6SizeDropdown(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.oneHalfFor619AirChamberFittingX6SizeDropdown);

        await this.oneHalfFor619AirChamberFittingX6SizeDropdown.click();

    };

    public async selectCastIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.castIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown);

        await this.castIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown.click();

    };

    public async selectSixteenthBendItemDescriptionDropdown(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.sixteenthBendItemDescriptionDropdown);

        await this.sixteenthBendItemDescriptionDropdown.click();

    };

    public async selectOneAndOneHalfForSixteenthBendSizeDropdown(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.oneAndOneHalfForSixteenthBendSizeDropdown);

        await this.oneAndOneHalfForSixteenthBendSizeDropdown.click();

    };
 
}; // end TicksheetPage