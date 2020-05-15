import { by, element } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';
 
export class TicksheetPage {   

    // buttons
    startTakeoffButton = element(by.id('btnAddNewTakeoff'));
    endTakeoffButton = element(by.id('btnSaveData'));
    nextSummaryButton = element(by.id('btnNavigateSummary'));
    doneButton = element(by.id('btnCancelNewTakeoff'));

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
    oneAndOneHalfForSixteenthBendSizeDropdown = element(by.css('[ng-reflect-ng-item-label="1-1/2"]'));
    
    // Quantity    
    quantityTextbox = element(by.id('tbNewTakeoffQuantity')).element(by.css('[class="dx-texteditor-input"]'));
    
    // Checkbox
    checkbox = element(by.css('[class="fas fa-check"]'));

    // Project drawings text
    projectDrawingsText = element(by.css('[class="title-drawings"]'));

    static timeout = 60000;
    
    public async clickStartTakeoffButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.startTakeoffButton);

        await this.startTakeoffButton.click();

    };

    public async clickPicklistDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.picklistDropdown);

        await this.picklistDropdown.click();

    };

    public async selectCopperTypeL955SolderedPicklistDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.copperTypeL955SolderedPicklistDropdown);

        await this.copperTypeL955SolderedPicklistDropdown.click();

    };

    public async clickItemDescriptionsDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.itemDescriptionsDropdown);

        await this.itemDescriptionsDropdown.click();

    };

    public async clickSizeDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.sizeDropdown);

        await this.sizeDropdown.click();

    };

    public async selectOneAndOneFourthSizeDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.oneAndOneFourthSizeDropdown);

        await this.oneAndOneFourthSizeDropdown.click();

    };
    
    public async enterValueInQuantityTextbox(value): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.quantityTextbox);

        await this.quantityTextbox.clear();

        await this.quantityTextbox.sendKeys(value);

    };

    public async clickCheckbox(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.checkbox);

        await this.checkbox.click();

    };

    public async clickEndTakeoffButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.endTakeoffButton);

        await this.endTakeoffButton.click();

    };

    public async clickNextSummaryButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.nextSummaryButton);

        await this.nextSummaryButton.click();

    };

    public async selectCap619AirChamberFittingX6ItemDescriptionDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.cap619AirChamberFittingX6ItemDescriptionDropdown);

        await this.cap619AirChamberFittingX6ItemDescriptionDropdown.click();

    };

    public async selectCap617TubeCapCItemDescriptionDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.cap617TubeCapCItemDescriptionDropdown);

        await this.cap617TubeCapCItemDescriptionDropdown.click();

    };

    public async selectOneHalfFor619AirChamberFittingX6SizeDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.oneHalfFor619AirChamberFittingX6SizeDropdown);

        await this.oneHalfFor619AirChamberFittingX6SizeDropdown.click();

    };

    public async selectCastIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.castIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown);

        await this.castIronDWVClass100NoHubSanitaryWasteUnderGroundPicklistDropdown.click();

    };

    public async selectSixteenthBendItemDescriptionDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.sixteenthBendItemDescriptionDropdown);

        await this.sixteenthBendItemDescriptionDropdown.click();

    };

    public async selectOneAndOneHalfForSixteenthBendSizeDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.oneAndOneHalfForSixteenthBendSizeDropdown);

        await this.oneAndOneHalfForSixteenthBendSizeDropdown.click();

    };

    public async clickProjectDrawingsText(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.projectDrawingsText);

        await this.projectDrawingsText.click();

    };

    public async clickDoneButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TicksheetPage.timeout, this.doneButton);

        await this.doneButton.click();

    };
 
}; // end TicksheetPage