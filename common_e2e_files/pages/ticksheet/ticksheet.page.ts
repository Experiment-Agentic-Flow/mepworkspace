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
    cap619AirChamberFittingX6ItemDescriptionDropdown = element.all(by.css('[class="ng-option ng-option-child"]')).get(24);
    cap617TubeCapCItemDescriptionDropdown = element.all(by.css('[class="ng-option ng-option-child"]')).get(23);
    sixteenthBendItemDescriptionDropdown = element.all(by.css('[class="ng-option ng-option-child"]')).get(12);
    
    // Size
    sizeDropdown = element.all(by.css('[class="dx-dropdowneditor-icon"]')).get(1);
    oneAndOneFourthSizeDropdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(7);
    oneHalfFor619AirChamberFittingX6SizeDropdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(0);
    oneAndOneHalfForSixteenthBendSizeDropdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(0);
    
    // Quantity
    quantityTextbox = element(by.css('[class="quantity-delete-cell dx-template-wrapper"]'));
    quantityTextbox2 = element(by.id('tbQuantity')).element(by.css('[class="dx-texteditor-input-container"]')).element(by.css('[class="dx-texteditor-input"]'));  

    // Checkbox
    checkbox = element(by.css('[class="fas fa-check"]'));

    // Project drawings text
    projectDrawingsText = element(by.css('[class="title-drawings"]'));

    

    static timeout = 15000;


    
    public async clickStartTakeoffButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.startTakeoffButton);

        await this.startTakeoffButton.click();
        await browser.sleep(5000);

    };

    public async clickPicklistDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.picklistDropdown);

        await this.picklistDropdown.click();
        await browser.sleep(5000);

    };

    public async selectCopperTypeL955SolderedPicklistDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.copperTypeL955SolderedPicklistDropdown);

        await this.copperTypeL955SolderedPicklistDropdown.click();
        await browser.sleep(5000);

    };

    public async clickItemDescriptionsDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.itemDescriptionsDropdown);

        await this.itemDescriptionsDropdown.click();
        await browser.sleep(5000);

    };

    public async clickSizeDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.sizeDropdown);

        await this.sizeDropdown.click();
        await browser.sleep(5000);

    };

    public async selectOneAndOneFourthSizeDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.oneAndOneFourthSizeDropdown);

        await this.oneAndOneFourthSizeDropdown.click();
        await browser.sleep(5000);

    };
    
    public async enterValueInQuantityTextbox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.quantityTextbox);
                
        await this.quantityTextbox.click();
        await browser.sleep(5000);
        
        await this.quantityTextbox2.sendKeys(value);
        await browser.sleep(5000);

    };

    public async clickCheckbox(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.checkbox);

        await this.checkbox.click();
        await browser.sleep(5000);

    };

    public async clickEndTakeoffButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.endTakeoffButton);

        await this.endTakeoffButton.click();
        await browser.sleep(5000);

    };

    public async clickNextSummaryButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.nextSummaryButton);

        await this.nextSummaryButton.click();
        await browser.sleep(5000);

    };

    public async selectCap619AirChamberFittingX6ItemDescriptionDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.cap619AirChamberFittingX6ItemDescriptionDropdown);

        await this.cap619AirChamberFittingX6ItemDescriptionDropdown.click();
        await browser.sleep(5000);

    };

    public async selectCap617TubeCapCItemDescriptionDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.cap617TubeCapCItemDescriptionDropdown);

        await this.cap617TubeCapCItemDescriptionDropdown.click();
        await browser.sleep(5000);

    };

    public async selectOneHalfFor619AirChamberFittingX6SizeDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.oneHalfFor619AirChamberFittingX6SizeDropdown);

        await this.oneHalfFor619AirChamberFittingX6SizeDropdown.click();
        await browser.sleep(5000);

    };

    public async selectCastIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.castIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown);

        await this.castIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown.click();
        await browser.sleep(5000);

    };

    public async selectSixteenthBendItemDescriptionDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.sixteenthBendItemDescriptionDropdown);

        await this.sixteenthBendItemDescriptionDropdown.click();
        await browser.sleep(5000);

    };

    public async selectOneAndOneHalfForSixteenthBendSizeDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.oneAndOneHalfForSixteenthBendSizeDropdown);

        await this.oneAndOneHalfForSixteenthBendSizeDropdown.click();
        await browser.sleep(5000);

    };

    public async clickProjectDrawingsText(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.projectDrawingsText);

        await this.projectDrawingsText.click();
        await browser.sleep(5000);

    };
 
}; // end TicksheetPage