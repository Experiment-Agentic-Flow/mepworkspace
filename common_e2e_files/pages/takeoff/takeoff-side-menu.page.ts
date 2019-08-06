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



    public getTextFromStartTakeoffButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.startTakeoffButton);

        return this.startTakeoffButton.getText();

    };

    public clickSetScaleDropdownEditorIcon(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.setScaleDropdownEditorIcon);

        this.setScaleDropdownEditorIcon.click();

    };

    public clickOneEigthEqualOneFootScaleDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.oneEigthEqualOneFootScaleDropdown);

        this.oneEigthEqualOneFootScaleDropdown.click();

    };

    public clickSetScaleButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.setScaleButton);

        this.setScaleButton.click();

    };

    public clickPicklistLink(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.picklistLink);

        this.picklistLink.click();

    };

    public clickStartTakeoffButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.startTakeoffButton);

        this.startTakeoffButton.click();

    };

    public clickCopperTypeLPressDropdownItem(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.copperTypeLPressDropdownItem);
        
        this.copperTypeLPressDropdownItem.click();

    };

    public clickItemDescriptionDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.itemDescriptionDropdown);
        
        this.itemDescriptionDropdown.click();

    };

    public clickUnionPxPM2960ZLDropdownItem(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.unionPxPM2960ZLDropdownItem);
        
        this.unionPxPM2960ZLDropdownItem.click();
        
    };
    
    public clickSizeDropdownEditorIcon(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.sizeDropdownEditorIcon);
        
        this.sizeDropdownEditorIcon.click();

    };

    public clickSizeOfOneAndOneHalfDropdownItem(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.sizeOfOneAndOneHalfDropdownItem);
       
        this.sizeOfOneAndOneHalfDropdownItem.click();

    };

    public clickNextSummaryButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(TakeoffSideMenuPage.timeout, this.nextSummaryButton);
       
        this.nextSummaryButton.click();

    };
    
}; // end TakeoffSideMenuPage