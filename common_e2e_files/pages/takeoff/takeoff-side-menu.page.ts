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
    oneEigthEqualOneFootScaleDropdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(6);
    copperTypeLPressDropdownItem = element(by.css('[title="Copper, Type L, Press-Potable Water, Cold"]'));
    itemDescriptionDropdown = element(by.css('[ng-reflect-bind-label="itemName"]'));
    sizeDropdownEditorIcon = element.all(by.css('[class="dx-dropdowneditor-icon"]')).get(1);


    // dropdown menu for item description - Copper, Type L, Press-Potable Water, Cold
    unionPxPM2960DropdownItem = element.all(by.css('[class="ng-option ng-option-child"]')).get(33);
    sizeOfOneAndOneHalfDropdownItem = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(4);
    
    
    
    static timeout = 10000;



    public async getTextFromStartTakeoffButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.startTakeoffButton);

        return await this.startTakeoffButton.getText();

    };

    public async clickSetScaleDropdownEditorIcon(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.setScaleDropdownEditorIcon);

        await this.setScaleDropdownEditorIcon.click();
        await browser.sleep(5000);

    };

    public async clickOneEigthEqualOneFootScaleDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.oneEigthEqualOneFootScaleDropdown);

        await this.oneEigthEqualOneFootScaleDropdown.click();
        await browser.sleep(5000);

    };

    public async clickSetScaleButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.setScaleButton);

        await this.setScaleButton.click();
        await browser.sleep(5000);

    };

    public async clickPicklistLink(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.picklistLink);

        await this.picklistLink.click();
        await browser.sleep(5000);

    };

    public async clickStartTakeoffButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.startTakeoffButton);

        await this.startTakeoffButton.click();
        await browser.sleep(5000);

    };

    public async clickCopperTypeLPressDropdownItem(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.copperTypeLPressDropdownItem);
        
        await this.copperTypeLPressDropdownItem.click();
        await browser.sleep(5000);

    };

    public async clickItemDescriptionDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.itemDescriptionDropdown);
        
        await this.itemDescriptionDropdown.click();
        await browser.sleep(5000);

    };

    public async clickUnionPxPM2960DropdownItem(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.unionPxPM2960DropdownItem);
        
        await this.unionPxPM2960DropdownItem.click();
        await browser.sleep(5000);
        
    };
    
    public async clickSizeDropdownEditorIcon(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.sizeDropdownEditorIcon);
        
        await this.sizeDropdownEditorIcon.click();
        await browser.sleep(5000);

    };

    public async clickSizeOfOneAndOneHalfDropdownItem(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.sizeOfOneAndOneHalfDropdownItem);
       
        await this.sizeOfOneAndOneHalfDropdownItem.click();
        await browser.sleep(5000);

    };

    public async clickNextSummaryButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.nextSummaryButton);
       
        await this.nextSummaryButton.click();
        await browser.sleep(5000);

    };
    
}; // end TakeoffSideMenuPage