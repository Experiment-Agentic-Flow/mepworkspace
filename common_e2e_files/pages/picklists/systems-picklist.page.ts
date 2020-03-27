import { browser, by, element, $, $$ } from 'protractor/built';
import { BrowserWaitHelper } from '../../utils/browserWaitHelper.util';
import { AnnotationHelper } from '../../utils/annotationHelper.util';


 
export class SystemsPicklistPage {
    

    
    // buttons and icons
    addSystemsButton = element(by.id('btnAddSystem'));
    saveButton = element(by.css('[aria-label="Save"]'));
    saveSystemButton = element(by.id('btnSaveSystem')).element(by.css('[class="dx-button-text"]'));    
    trashCanIcon = element.all(by.css('[class="picklist-remove"]'));
    cancelAddSystemButton = element(by.id('btnCancelSystem'));
    editPencilIcon2 = element.all(by.css('[class="edit-pencil"]'));
    editPencilIcon = element.all(by.id('editImage'));
    
    addPicklistButton = element(by.id('btnAddMaterialNew'));
    createNewSystemButton = element(by.css('[class="system-select-create"]'));
    nextBeginTakeoffButton = element(by.id('btnBeginTakeoff'));
    nextSystemsButton = element(by.id('btnNextSystems'));
    removeThisSystemButton = element(by.id('btnRemoveSystemNew'));
    removeSystemOnPopupButton = element(by.css('[aria-label="Remove"]')).element(by.css('[class="dx-button-text"]'));
    cancelRemoveSystemOnPopupButton = element(by.css('[aria-label="Cancel"]')).element(by.css('[class="dx-button-text"]'));
    mepBusySpinner = element(by.css('[ng-reflect-mep-busy="true"]'));

    /* Add Systems */
    
    // System select name dropdown items
    potableWaterColdAddSystem = element(by.cssContainingText('.system-select-name', 'Potable Water, Cold'));
    heatingHotWaterReturnAddSystem = element(by.cssContainingText('.system-select-name', 'Heating Hot Water (Return)'));
    condenserWaterAddSystem = element(by.cssContainingText('.system-select-name', 'Condenser Water'));
    condensateSteamAddSytem = element(by.cssContainingText('.system-select-name', 'Condensate (Steam)'));
    chilledWaterReturnAddSystem = element(by.cssContainingText('.system-select-name', 'Chilled Water (Return)'));
    sanitaryWasteUnderGroundAddSystem = element(by.cssContainingText('.system-select-name', 'Sanitary Waste, Under Ground'));
    
    /* Systems page */

    // Systems displayed after system has been added
    potableWaterColdSystemDisplayed = element(by.cssContainingText('.static-estimate-name', ' Potable Water, Cold '));
    testSystemNameSystemDisplayed = element(by.cssContainingText('.static-estimate-name', ' Test System Name '));
    allStaticEstimateNames = element.all(by.css('[class="static-estimate-name"]'));    
    jobItemsSystemDisplayed = element(by.cssContainingText('.static-estimate-name', ' Job Items '));

    // Added Picklists displayed after system has been added
    copperTypeLPressAddedPicklist = element(by.cssContainingText('.picklist-element', ' Copper, Type L, Press '));
    PEXCrimpExpansionRingPlasticFittingsAddedPicklist = element(by.cssContainingText('.picklist-element', ' PEX, Crimp/Expansion Ring, Plastic Fittings '));
    PEXCrimpExpansionRingBrassFittingsAddedPicklist = element(by.cssContainingText('.picklist-element', ' PEX, Crimp/Expansion Ring, Brass Fittings '));
    copperTypeL955SolderedAddedPicklist = element.all(by.cssContainingText('.picklist-element', ' Copper, Type L, 95/5 Solder '));
    forgedSteel3000ThreadAddedPicklist = element(by.cssContainingText('.picklist-element', ' Forged Steel, 3000#, Thread '));
    pvcSch40SolventCement = element.all(by.cssContainingText('.picklist-element', ' PVC, SCH 40, Solvent Cement '));
    
    // Color displayed on Systems page    
    colorDisplayedPotableWaterColdSystem = element(by.id('trigger'));  // light green now instead of blue
    newColorDisplayedPotableWaterColdNavyBlue = element(by.css('[style="background-color: rgb(0, 11, 105);"]'));

    /* Edit section */

    // Systems editable fields
    systemNameEditField = element(by.css('[class="system-select-holder"]')).element(by.css('[class="dx-texteditor-input"]'));
    pickListDropdownEditorIcon = element.all(by.css('[class="dx-dropdowneditor-icon"]'));

    // Picklist items that you can select from when adding or editing a system
    copperTypeL955SolderPicklistDropdown = element(by.id('Copper, Type L, 95/5 Solder'));
    forgedSteel3000ThreadPicklistDropdown = element(by.id('Forged Steel, 3000#, Thread'));

    // Picklist items selected by default
    picklistItems = element.all(by.css('[class="dx-texteditor-input"]'));
    
    // Edit Color selectors    
    //colorSelectorPopupNavyBlue = element(by.css('[style="background-color: rgb(0, 11, 105); height: 32px; width: 32px;"]'));
    colorSelectorPopupNavyBlue = element(by.id('#000B69'));    
    
    /* Create New System */
    nameTextBoxCreateNewSystem = element(by.css('[name="name"]'));
    USCustomaryUnitsFeetInchesRadioButton = element.all(by.css('[class="dx-item-content"]')); // need get(0)
    metricCentimetersMetersRadioButton = element.all(by.css('[class="dx-item-content"]')); // need get(1)    
    saveSystemButtonCreateNewSystem = element.all(by.css('[aria-label="Save System"]'));
    systemNameIsRequiredNewSystem = element.all(by.css('[class="dx-item-content dx-validationsummary-item-content"]'));
    unitsIsRequiredNewSystem = element.all(by.css('[class="dx-item-content dx-validationsummary-item-content"]'));
    

    
    // static variables
    static timeout = 20000;


    
    public async clickAddSystemsButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.addSystemsButton);

        await this.addSystemsButton.click();

    };

    public async selectPotableWaterColdAddSystem(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.potableWaterColdAddSystem);

        await this.potableWaterColdAddSystem.click();

    };

    public async clickSaveSystemButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.saveSystemButton);

        await this.saveSystemButton.click();

    };

    public async returnPotableWaterColdSystemDisplayed(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.potableWaterColdSystemDisplayed);

        let result = await this.potableWaterColdSystemDisplayed.getText();

        return result;

    };

    public async returnCopperTypeLPressAddedPicklist(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.copperTypeLPressAddedPicklist);

        let result = await this.copperTypeLPressAddedPicklist.getText();

        return result;

    };

    public async clickEditPencilIcon(rowNumber): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.editPencilIcon);
       
        await this.editPencilIcon.get(rowNumber).click();
                
    };

    public async clickColorDisplayedPotableWaterColdSystem(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.colorDisplayedPotableWaterColdSystem);

        await this.colorDisplayedPotableWaterColdSystem.click();

    };

    public async clickColorSelectorPopupNavyBlue(): Promise<any> {
        
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.colorSelectorPopupNavyBlue);

        await this.colorSelectorPopupNavyBlue.click();
        
    };

    public async clickSaveButton(): Promise<any> {
        
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.saveButton);

        await this.saveButton.click();
        
    };

    public async returnNewColorDisplayedPotableWaterColdNavyBlue(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.newColorDisplayedPotableWaterColdNavyBlue);

        let result = await this.newColorDisplayedPotableWaterColdNavyBlue.getCssValue('background-color');

        return result;

    };

    public async changeTextOnSystemNameEditField(name): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.systemNameEditField);

        await this.systemNameEditField.clear();

        await this.systemNameEditField.sendKeys(name);

    };

    public async selectHeatingHotWaterReturnAddSystem(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.heatingHotWaterReturnAddSystem);

        await this.heatingHotWaterReturnAddSystem.click();

    };

    public async clickTrashCanIcon(rowNumber): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.trashCanIcon);

        await this.trashCanIcon.get(rowNumber).click();

    };

    public async returnPEXCrimpExpansionRingPlasticFittingsAddedPicklist(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.PEXCrimpExpansionRingPlasticFittingsAddedPicklist);

        let result = await this.PEXCrimpExpansionRingPlasticFittingsAddedPicklist.getText();

        return result;

    };

    public async returnPEXCrimpExpansionRingBrassFittingsAddedPicklist(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.PEXCrimpExpansionRingBrassFittingsAddedPicklist);

        let result = await this.PEXCrimpExpansionRingBrassFittingsAddedPicklist.getText();

        return result;

    };

    public async clickCancelAddSystemButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.cancelAddSystemButton);

        await this.cancelAddSystemButton.click();

    };

    public async selectCondenserWaterAddSystem(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.condenserWaterAddSystem);

        await this.condenserWaterAddSystem.click();
        
    };

    public async clickPickListDropdownEditorIcon(rowNumber): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();        
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.pickListDropdownEditorIcon);

        await this.pickListDropdownEditorIcon.get(rowNumber).click();

    };

    public async selectCopperTypeL955SolderPicklistDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.copperTypeL955SolderPicklistDropdown);

        this.copperTypeL955SolderPicklistDropdown.click();        

    };

    public async returnCopperTypeL955SolderedAddedPicklist(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.copperTypeL955SolderedAddedPicklist);
        
        let result = await this.copperTypeL955SolderedAddedPicklist.getText();

        return result;

    };

    public async isPotableWaterColdSystemDisplayed(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.potableWaterColdSystemDisplayed);
       
        let result = await this.potableWaterColdSystemDisplayed.isPresent();

        return result;

    };

    public async selectCondensateSteamAddSytem(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.condensateSteamAddSytem);
       
        await this.condensateSteamAddSytem.click();

    };

    public async clickAddPicklistButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.addPicklistButton);
       
        await this.addPicklistButton.click();

    };

    public async selectForgedSteel3000ThreadPicklistDropdown(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.forgedSteel3000ThreadPicklistDropdown);
       
        await this.forgedSteel3000ThreadPicklistDropdown.click();

    };

    public async returnForgedSteel3000ThreadAddedPicklistt(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.forgedSteel3000ThreadAddedPicklist);
       
        let result = await this.forgedSteel3000ThreadAddedPicklist.getText();

        return result;

    };

    public async clickCreateNewSystemButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.createNewSystemButton);
       
        await this.createNewSystemButton.click();

    };
    
    public async sendKeysOneCharAtATime(estimateName, element): Promise<any> {


        for (let i = 0; i < estimateName.length; i++) {
            
            await element.sendKeys(estimateName.charAt(i));

        };

    };

    public async enterNameTextBoxCreateNewSystem(name): Promise<any> {
        
        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.nameTextBoxCreateNewSystem);
       
        await this.nameTextBoxCreateNewSystem.clear();

        await this.sendKeysOneCharAtATime(name, this.nameTextBoxCreateNewSystem);

    };

    public async selectUSCustomaryUnitsFeetInchesRadioButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.USCustomaryUnitsFeetInchesRadioButton);
       
        let USCustomary = 0;
        await this.USCustomaryUnitsFeetInchesRadioButton.get(USCustomary).click();

    };

    public async selectMetricCentimetersMetersRadioButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.metricCentimetersMetersRadioButton);
       
        let Metric = 1;
        await this.metricCentimetersMetersRadioButton.get(Metric).click();

    };

    public async clickSaveSystemButtonCreateNewSystem(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.saveSystemButtonCreateNewSystem);

        await this.saveSystemButtonCreateNewSystem.click();
        
    };

    public async returnTestSystemNameSystemDisplayed(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.testSystemNameSystemDisplayed);
        
        let result = await this.testSystemNameSystemDisplayed.getText();
        
        return result;

    };

    public async countOfAllStaticEstimateNames(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.allStaticEstimateNames);
       
        let result = await this.allStaticEstimateNames.count();

        return result;

    };

    public async returnSystemNameIsRequiredNewSystem(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.systemNameIsRequiredNewSystem);
       
        let result = await this.systemNameIsRequiredNewSystem.get(0).getText();

        return result;

    };

    public async returnUnitsIsRequiredNewSystem(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.unitsIsRequiredNewSystem);
       
        let result = await this.unitsIsRequiredNewSystem.get(1).getText();

        return result;

    };

    public async clickNextBeginTakeoffButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.nextBeginTakeoffButton);
       
        await this.nextBeginTakeoffButton.click();

    };

    public async returnSpecificPicklistItem(rowNumber): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.picklistItems);
       
        let result = await this.picklistItems.get(rowNumber).getAttribute('value');

        return result;
        
    };

    public async clickRemoveThisSystemButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.removeThisSystemButton);
       
        await this.removeThisSystemButton.click();

    };

    public async clickRemoveSystemOnPopupButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.removeSystemOnPopupButton);
       
        await this.removeSystemOnPopupButton.click();

    };

    public async returnJobItemsSystemDisplayed(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.jobItemsSystemDisplayed);
      
        let result = await this.jobItemsSystemDisplayed.getText();

        return result;

    };

    public async clickCancelRemoveSystemOnPopupButton(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.cancelRemoveSystemOnPopupButton);
      
        await this.cancelRemoveSystemOnPopupButton.click();

    };

    public async selectChilledWaterReturnAddSystem(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.chilledWaterReturnAddSystem);
      
        await this.chilledWaterReturnAddSystem.click();

    };

    public async selectSanitaryWasteUnderGroundAddSystem(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilPresenceOf(SystemsPicklistPage.timeout, this.sanitaryWasteUnderGroundAddSystem);
      
        await this.sanitaryWasteUnderGroundAddSystem.click();

    };

    public async waitForMepBusySpinner(): Promise<any> {

        const browserWaitHelper = new BrowserWaitHelper();
        await browserWaitHelper.browserWaitUntilInvisibilityOf(SystemsPicklistPage.timeout, this.mepBusySpinner);
        
        let result = await true;

        return result;

    };

}; // end SystemsPicklistPage