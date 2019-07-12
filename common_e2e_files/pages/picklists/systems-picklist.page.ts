import { browser, by, element, $, $$ } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';


 
export class SystemsPicklistPage {
    

    
    // buttons and icons
    addSystemsButton = element(by.id('btnAddSystem'));
    saveButton = element(by.css('[aria-label="Save"]'));
    saveSystemButton = element(by.id('btnSaveSystem'));
    trashCanIcon = element.all(by.css('[class="picklist-remove"]'));
    cancelAddSystemButton = element(by.id('btnCancelSystem'));
    editPencilIcon = element.all(by.css('[class="edit-pencil"]'));
    addPicklistButton = element(by.id('btnAddMaterialNew'));
    createNewSystemButton = element(by.css('[class="system-select-create"]'));
    nextBeginTakeoffButton = element(by.id('btnBeginTakeoff'));
    removeThisSystemButton = element(by.id('btnRemoveSystemNew'));
    removeSystemOnPopupButton = element(by.css('[aria-label="Remove"]'));
    cancelRemoveSystemOnPopupButton = element(by.css('[aria-label="Cancel"]'));




    /* Add Systems */
    
    // System select name dropdown items
    potableWaterColdAddSystem = element(by.cssContainingText('.system-select-name', 'Potable Water, Cold'));
    heatingHotWaterReturnAddSystem = element(by.cssContainingText('.system-select-name', 'Heating Hot Water (Return)'));
    condensedWaterAddSystem = element(by.cssContainingText('.system-select-name', 'Condensed Water'));
    steamCondensateAddSytem = element(by.cssContainingText('.system-select-name', 'Steam (Condensate)'));
    chilledWaterReturnAddSystem = element(by.cssContainingText('.system-select-name', 'Chilled Water (Return)'));
    


    
    /* Systems page */

    // Systems displayed after system has been added
    potableWaterColdSystemDisplayed = element(by.cssContainingText('.static-estimate-name', ' Potable Water, Cold '));
    testSystemNameSystemDisplayed = element(by.cssContainingText('.static-estimate-name', ' Test System Name '));
    allStaticEstimateNames = element.all(by.css('[class="static-estimate-name"]'));
    jobItemsSystemDisplayed = element(by.cssContainingText('.static-estimate-name', ' Job Items '));

    // Added Picklists displayed after system has been added
    copperTypeLPressAddedPicklist = element(by.cssContainingText('.picklist-element', ' Copper, Type L, Press '));
    PEXCrimpExpansionPlasticFittingsAddedPicklist = element(by.cssContainingText('.picklist-element', ' PEX, Crimp/Expansion, Plastic Fittings '));
    PEXCrimpExpansionBrassFittingsAddedPicklist = element(by.cssContainingText('.picklist-element', ' PEX, Crimp/Expansion, Brass Fittings '));
    copperTypeL955SolderedAddedPicklist = element(by.cssContainingText('.picklist-element', ' Copper, Type L, 95/5 Soldered '));
    forgedSteel3000ThreadedAddedPicklist = element(by.cssContainingText('.picklist-element', ' Forged Steel, 3000#, Threaded '));
    
    // Color displayed on Systems page
    colorDisplayedPotableWaterColdSystemLightBlue = element(by.css('[style="background-color: rgb(170, 240, 245);"]'));
    newColorDisplayedPotableWaterColdNavyBlue = element(by.css('[style="background-color: rgb(0, 11, 105);"]'));


    /* Edit section */

    // Systems editable fields
    systemNameEditField = element(by.css('[class="system-select-holder"]')).element(by.css('[class="dx-texteditor-input"]'));
    pickListDropdownEditorIcon = element.all(by.css('[class="dx-dropdowneditor-icon"]'));

    // Picklist items that you can select from when adding or editing a system
    copperTypeL955SolderedPicklistDropdown = element(by.id('Copper, Type L, 95/5 Soldered'));
    forgedSteel3000ThreadedPicklistDropdown = element(by.id('Forged Steel, 3000#, Threaded'));

    // Picklist items selected by default
    picklistItems = element.all(by.css('[class="dx-texteditor-input"]'));
    
    // Edit Color selectors    
    colorSelectorPopupNavyBlue = element(by.css('[style="background-color: rgb(0, 11, 105); height: 32px; width: 32px;"]'));
    


    /* Create New System */
    nameTextBoxCreateNewSystem = element(by.css('[name="name"]'));
    USCustomaryUnitsFeetInchesRadioButton = element.all(by.css('[class="dx-item-content"]')); // need get(0)
    metricCentimetersMetersRadioButton = element.all(by.css('[class="dx-item-content"]')); // need get(1)    
    saveSystemButtonCreateNewSystem = element.all(by.css('[aria-label="Save System"]'));
    systemNameIsRequiredNewSystem = element.all(by.css('[class="dx-item-content dx-validationsummary-item-content"]'));
    unitsIsRequiredNewSystem = element.all(by.css('[class="dx-item-content dx-validationsummary-item-content"]'));
    

    
    // static variables
    static timeout = 10000;



    
    public clickAddSystemsButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.addSystemsButton);

        this.addSystemsButton.click();

    };

    public selectPotableWaterColdAddSystem(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.potableWaterColdAddSystem);

        this.potableWaterColdAddSystem.click();

    };

    public clickSaveSystemButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.saveSystemButton);

        this.saveSystemButton.click();

    };

    public returnPotableWaterColdSystemDisplayed(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.potableWaterColdSystemDisplayed);

        return this.potableWaterColdSystemDisplayed.getText();

    };

    public returnCopperTypeLPressAddedPicklist(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.copperTypeLPressAddedPicklist);

        return this.copperTypeLPressAddedPicklist.getText();
    };

    public clickEditPencilIcon(rowNumber): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.editPencilIcon);

        this.editPencilIcon.get(rowNumber).click();
    };

    public clickColorDisplayedPotableWaterColdSystemLightBlue(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.colorDisplayedPotableWaterColdSystemLightBlue);

        this.colorDisplayedPotableWaterColdSystemLightBlue.click();

    };

    public clickColorSelectorPopupNavyBlue(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.colorSelectorPopupNavyBlue);

        this.colorSelectorPopupNavyBlue.click();

    };

    public clickSaveButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.saveButton);

        this.saveButton.click();

    };

    public returnNewColorDisplayedPotableWaterColdNavyBlue(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.newColorDisplayedPotableWaterColdNavyBlue);

        return this.newColorDisplayedPotableWaterColdNavyBlue.getCssValue('background-color');
    };

    public changeTextOnSystemNameEditField(name): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.systemNameEditField);

        this.systemNameEditField.clear();
        this.systemNameEditField.sendKeys(name);

    };

    public selectHeatingHotWaterReturnAddSystem(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.heatingHotWaterReturnAddSystem);

        this.heatingHotWaterReturnAddSystem.click();

    };

    public clickTrashCanIcon(rowNumber): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.trashCanIcon);

        this.trashCanIcon.get(rowNumber).click();

    };

    public returnPEXCrimpExpansionPlasticFittingsAddedPicklist(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.PEXCrimpExpansionPlasticFittingsAddedPicklist);

        return this.PEXCrimpExpansionPlasticFittingsAddedPicklist.getText();
    }

    public returnPEXCrimpExpansionBrassFittingsAddedPicklist(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.PEXCrimpExpansionBrassFittingsAddedPicklist);

        return this.PEXCrimpExpansionBrassFittingsAddedPicklist.getText();

    };

    public clickCancelAddSystemButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.cancelAddSystemButton);

        this.cancelAddSystemButton.click();

    };

    public selectCondensedWaterAddSystem(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.condensedWaterAddSystem);

        this.condensedWaterAddSystem.click();

    };

    public clickPickListDropdownEditorIcon(rowNumber): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.pickListDropdownEditorIcon);

        this.pickListDropdownEditorIcon.get(rowNumber).click();

    };

    public selectCopperTypeL955SolderedPicklistDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.copperTypeL955SolderedPicklistDropdown);

        //this.copperTypeL955SolderedPicklistDropdown.click();
        // had to change this since the item was not at the top of the pick list anymore
        browser.actions()
            .mouseMove(this.copperTypeL955SolderedPicklistDropdown)
            .click()
            .perform();

    };

    public returnCopperTypeL955SolderedAddedPicklist(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.copperTypeL955SolderedAddedPicklist);
        
        return this.copperTypeL955SolderedAddedPicklist.getText();

    };

    public isPotableWaterColdSystemDisplayed(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.potableWaterColdSystemDisplayed);
       
        return this.potableWaterColdSystemDisplayed.isPresent();
    };

    public selectSteamCondensateAddSytem(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.steamCondensateAddSytem);
       
        this.steamCondensateAddSytem.click();

    };

    public clickAddPicklistButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.addPicklistButton);
       
        this.addPicklistButton.click();

    };

    public selectForgedSteel3000ThreadedPicklistDropdown(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.forgedSteel3000ThreadedPicklistDropdown);
       
        this.forgedSteel3000ThreadedPicklistDropdown.click();

    };

    public returnforgedSteel3000ThreadedAddedPicklist(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.forgedSteel3000ThreadedAddedPicklist);
       
        return this.forgedSteel3000ThreadedAddedPicklist.getText();
    };

    public clickCreateNewSystemButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.createNewSystemButton);
       
        this.createNewSystemButton.click();

    };

    public enterNameTextBoxCreateNewSystem(name): any {
        
        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.nameTextBoxCreateNewSystem);
       
        this.nameTextBoxCreateNewSystem.clear();
        this.nameTextBoxCreateNewSystem.sendKeys(name);

    };

    public selectUSCustomaryUnitsFeetInchesRadioButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.USCustomaryUnitsFeetInchesRadioButton);
       
        let USCustomary = 0;
        this.USCustomaryUnitsFeetInchesRadioButton.get(USCustomary).click();

    };

    public selectMetricCentimetersMetersRadioButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.metricCentimetersMetersRadioButton);
       
        let Metric = 1;
        this.metricCentimetersMetersRadioButton.get(Metric).click();

    };

    public clickSaveSystemButtonCreateNewSystem(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.saveSystemButtonCreateNewSystem);
               
        this.saveSystemButtonCreateNewSystem.click();
        
    };

    public returnTestSystemNameSystemDisplayed(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.testSystemNameSystemDisplayed);
        
        return this.testSystemNameSystemDisplayed.getText();

    };

    public countOfAllStaticEstimateNames(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.allStaticEstimateNames);
       
        return this.allStaticEstimateNames.count();

    };

    public returnSystemNameIsRequiredNewSystem(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.systemNameIsRequiredNewSystem);
       
        return this.systemNameIsRequiredNewSystem.get(0).getText();

    };

    public returnUnitsIsRequiredNewSystem(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.unitsIsRequiredNewSystem);
       
        return this.unitsIsRequiredNewSystem.get(1).getText();

    };

    public clickNextBeginTakeoffButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.nextBeginTakeoffButton);
       
        this.nextBeginTakeoffButton.click();

    };

    public returnSpecificPicklistItem(rowNumber): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.picklistItems);
       
        return this.picklistItems.get(rowNumber).getAttribute('value');
    };

    public clickRemoveThisSystemButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.removeThisSystemButton);
       
        this.removeThisSystemButton.click();

    };

    public clickRemoveSystemOnPopupButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.removeSystemOnPopupButton);
       
        this.removeSystemOnPopupButton.click();

    };

    public returnJobItemsSystemDisplayed(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.jobItemsSystemDisplayed);
      
        return this.jobItemsSystemDisplayed.getText();

    };

    public clickCancelRemoveSystemOnPopupButton(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.cancelRemoveSystemOnPopupButton);
      
        this.cancelRemoveSystemOnPopupButton.click();

    };

    public selectChilledWaterReturnAddSystem(): any {

        let browserWaitHelper = new BrowserWaitHelper();
        browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.chilledWaterReturnAddSystem);
      
        this.chilledWaterReturnAddSystem.click();

    };
 
}; // end SystemsPicklistPage