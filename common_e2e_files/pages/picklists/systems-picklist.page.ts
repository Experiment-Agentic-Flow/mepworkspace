import { browser, by, element, $, $$ } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class SystemsPicklistPage {
    

    
    addSystemsButton = element(by.id('btnAddSystem'));
    selectSystemContainer = element(by.css('[class="ng-value-container"]'));
    potableWaterColdDropdownItem = element(by.cssContainingText('.system-select-name', 'Potable Water, Cold'));
    saveSystemButton = element(by.id('btnSaveSystem'));
    potableWaterCold = element(by.cssContainingText('.static-estimate-name', ' Potable Water, Cold '));
    picklistCopperTypeLPress = element(by.cssContainingText('.picklist-element', ' Copper, Type L, Press '));
    colorSelectorPotableWaterColdLightBlue = element(by.css('[style="background-color: rgb(170, 240, 245);"]'));
    colorSelectorNavyBlue = element(by.css('[style="background-color: rgb(0, 11, 105); height: 32px; width: 32px;"]'));
    saveButton = element(by.css('[aria-label="Save"]'));
    colorSelectorPotableWaterColdNavyBlue = element(by.css('[style="background-color: rgb(0, 11, 105);"]'));
    systemNameEditField = element(by.css('[class="system-select-holder"]')).element(by.css('[class="dx-texteditor-input"]'));
    heatingHotWaterReturnDropdownItem = element(by.cssContainingText('.system-select-name', 'Heating Hot Water (Return)'));
    trashCanIcon = element.all(by.css('[class="picklist-remove"]'));
    PEXCrimpExpansionPlasticFittingsPicklistDropdown = element(by.cssContainingText('.picklist-element', ' PEX, Crimp/Expansion, Plastic Fittings '));
    PEXCrimpExpansionBrassFittingsPicklistDropdown = element(by.cssContainingText('.picklist-element', ' PEX, Crimp/Expansion, Brass Fittings '));
    cancelAddSystemButton = element(by.id('btnCancelSystem'));
    

    
    
    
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

    public clickPotableWaterCold(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.potableWaterCold);

        this.potableWaterCold.click();
    };

    public clickColorSelectorPotableWaterColdLightBlue(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.colorSelectorPotableWaterColdLightBlue);

        this.colorSelectorPotableWaterColdLightBlue.click();

    };

    public clickColorSelectorNavyBlue(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.colorSelectorNavyBlue);

        this.colorSelectorNavyBlue.click();

    };

    public clickSaveButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.saveButton);

        this.saveButton.click();

    };

    public returnColorSelectorPotableWaterColdNavyBlue(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.colorSelectorPotableWaterColdNavyBlue);

        return this.colorSelectorPotableWaterColdNavyBlue.getCssValue('background-color');
    };

    public changeTextOnSystemNameEditField(name): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.systemNameEditField);

        this.systemNameEditField.clear();
        this.systemNameEditField.sendKeys(name);

    };

    public selectHeatingHotWaterReturnDropdownItem(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.heatingHotWaterReturnDropdownItem);

        this.heatingHotWaterReturnDropdownItem.click();

    };

    public clickTrashCanIcon(rowNumber): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.trashCanIcon);

        this.trashCanIcon.get(rowNumber).click();

    };

    public returnPEXCrimpExpansionPlasticFittingsPicklistDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.PEXCrimpExpansionPlasticFittingsPicklistDropdown);

        return this.PEXCrimpExpansionPlasticFittingsPicklistDropdown.getText();
    }

    public returnPEXCrimpExpansionBrassFittingsPicklistDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.PEXCrimpExpansionBrassFittingsPicklistDropdown);

        return this.PEXCrimpExpansionBrassFittingsPicklistDropdown.getText();

    };

    public clickCancelAddSystemButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.cancelAddSystemButton);

        this.cancelAddSystemButton.click();

    };
 
}; // end SystemsPicklistPage