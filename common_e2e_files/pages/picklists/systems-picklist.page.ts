import { browser, by, element, $, $$ } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class SystemsPicklistPage {
    

    
    addSystemsButton = element(by.id('btnAddSystem'));
    selectSystemContainer = element(by.css('[class="ng-value-container"]'));
    potableWaterColdDropdownItem = element(by.cssContainingText('.system-select-name', 'Potable Water, Cold'));
    saveSystemButton = element(by.id('btnSaveSystem'));
    potableWaterCold = element(by.cssContainingText('.static-estimate-name', ' Potable Water, Cold '));
    picklistCopperTypeLPress = element(by.cssContainingText('.picklist-element', ' Copper, Type L, Press '));

    
    
    
    static timeout = 10000;


    
    public clickAddSystemsButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.addSystemsButton);

        this.addSystemsButton.click();

    };

    public selectPotableWaterColdDropdownItem(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.potableWaterColdDropdownItem);

        this.potableWaterColdDropdownItem.click();

    };

    public clickSaveSystemButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.saveSystemButton);

        this.saveSystemButton.click();

    };

    public returnPotableWaterColdResult(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.potableWaterCold);

        return this.potableWaterCold.getText();

    };

    public returnPicklistCopperTypeLPressResult(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.picklistCopperTypeLPress);

        return this.picklistCopperTypeLPress.getText();
    };

    
 
}; // end SystemsPicklistPage