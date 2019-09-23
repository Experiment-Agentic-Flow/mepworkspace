import {ElementArrayFinder, ElementFinder} from 'protractor/built/element'; 
import {browser, by, element, $, $$, protractor} from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';



export class TakeoffSideMenuPage {



    // buttons
    startTakeoffButton = element(by.id('btnAddItem'));
    setScaleButton = element(by.id('btnSetScale2'));
    nextSummaryButton = element(by.id('btnNavigateSummary'));

    // links
    picklistLink = element(by.id('groupedSystemsSelectBox')).element(by.css('[class="fas fa-caret-down fa-lg"]'));

    // dropdown menus
    setScaleDropdownEditorIcon = element.all(by.css('[class="dx-dropdowneditor-icon"]')).get(0);
    oneEigthEqualOneFootScaleDropdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(7);            
    copperTypeLPressDropdownItem = element(by.css('[title="Copper, Type L, Press-Potable Water, Cold"]'));
    itemDescriptionDropdown = element(by.css('[addtagtext="Search and Create:"]'));
    sizeDropdownEditorIcon = element.all(by.css('[class="dx-dropdowneditor-icon"]')).get(1);


    // dropdown menu for item description - Copper, Type L, Press-Potable Water, Cold
    unionPxPM2960ZLDropdownItem = element.all(by.css('[class="ng-option ng-option-child"]')).get(0);
    sizeOfOneAndOneHalfDropdownItem = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(4);
    
    
    
    static timeout = 10000;



    public async getTextFromStartTakeoffButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.startTakeoffButton);

        return await this.startTakeoffButton.getText();

    };

    public async clickSetScaleDropdownEditorIcon(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.setScaleDropdownEditorIcon);

        await this.setScaleDropdownEditorIcon.click();

    };

    public async clickOneEigthEqualOneFootScaleDropdown(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.oneEigthEqualOneFootScaleDropdown);

        await this.oneEigthEqualOneFootScaleDropdown.click();

    };

    public async clickSetScaleButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.setScaleButton);

        await this.setScaleButton.click();

    };

    public async clickPicklistLink(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.picklistLink);

        await this.picklistLink.click();

    };

    public async clickStartTakeoffButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.startTakeoffButton);

        await this.startTakeoffButton.click();

    };

    public async clickCopperTypeLPressDropdownItem(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.copperTypeLPressDropdownItem);
        
        await this.copperTypeLPressDropdownItem.click();

    };

    public async clickItemDescriptionDropdown(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.itemDescriptionDropdown);
        
        await this.itemDescriptionDropdown.click();

    };

    public async clickUnionPxPM2960ZLDropdownItem(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.unionPxPM2960ZLDropdownItem);
        
        await this.unionPxPM2960ZLDropdownItem.click();
        
    };
    
    public async clickSizeDropdownEditorIcon(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.sizeDropdownEditorIcon);
        
        await this.sizeDropdownEditorIcon.click();

    };

    public async clickSizeOfOneAndOneHalfDropdownItem(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.sizeOfOneAndOneHalfDropdownItem);
       
        await this.sizeOfOneAndOneHalfDropdownItem.click();

    };

    public async clickNextSummaryButton(): Promise<any> {

        //let browserWaitHelper = await new BrowserWaitHelper();
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.nextSummaryButton);
       
        await this.nextSummaryButton.click();

    };
    
}; // end TakeoffSideMenuPage