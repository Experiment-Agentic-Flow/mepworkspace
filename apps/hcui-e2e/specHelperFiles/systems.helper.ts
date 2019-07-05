import { browser, by, element, $, $$ } from 'protractor/built'; 
import { SystemsPicklistPage } from '../../../common_e2e_files/pages/picklists/systems-picklist.page';
import { UploadDrawingsPage } from '../../../common_e2e_files/pages/drawings/upload-drawings.page';
import { TakeoffSideMenuPage } from '../../../common_e2e_files/pages/takeoff/takeoff-side-menu.page';



 
export class SystemsHelper {

    private commonStepsToAddSystem(): any {

        let uploadDrawingsPage = new UploadDrawingsPage();
        let systemsPicklistPage = new SystemsPicklistPage();

        uploadDrawingsPage.clickNextSelectSystemsButton();

        systemsPicklistPage.clickAddSystemsButton();

    };
    
    
    public addSystem(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        this.commonStepsToAddSystem();

        systemsPicklistPage.selectPotableWaterColdAddSystem();

        // this causes the screen to scroll to the bottom of the page
        browser.executeScript('window.scrollTo(0,10000)');

        systemsPicklistPage.clickSaveSystemButton();

    };

    public verifyAddSystem(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let result = systemsPicklistPage.returnPotableWaterColdSystemDisplayed();

        return result;

    };
    
    public verifyPicklistCopperTypeLPressResult(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let result = systemsPicklistPage.returnCopperTypeLPressAddedPicklist();

        return result;

    };

    public addSystemColor(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let rowNumber = 0;
        systemsPicklistPage.clickEditPencilIcon(rowNumber);

        systemsPicklistPage.clickColorDisplayedPotableWaterColdSystemLightBlue();

        systemsPicklistPage.clickColorSelectorPopupNavyBlue();

        // this causes the screen to scroll to the bottom of the page
        browser.executeScript('window.scrollTo(0,10000)');

        systemsPicklistPage.clickSaveButton();
        
    };

    public verifyAddSystemColor(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let result = systemsPicklistPage.returnNewColorDisplayedPotableWaterColdNavyBlue();

        return result;
    };

    public addSystemRename(name): any {

        let systemsPicklistPage = new SystemsPicklistPage();
        
        let rowNumber = 0;
        systemsPicklistPage.clickEditPencilIcon(rowNumber);
        
        systemsPicklistPage.changeTextOnSystemNameEditField(name);

        // this causes the screen to scroll to the bottom of the page
        browser.executeScript('window.scrollTo(0,10000)');

        systemsPicklistPage.clickSaveButton();

    };

    public verifyAddSystemRename(): any {

        let result = this.verifyAddSystem();

        return result;

    };

    public addSystemDeletePicklist(saveOrCancel): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        this.commonStepsToAddSystem();

        systemsPicklistPage.selectHeatingHotWaterReturnAddSystem();

        let rowNumberToDelete = 0;
        let numberOfPicklistItemsToRemove = 4;

        // loop through and delete first 4 non-PEX picklists
        for (let i = 0; i < numberOfPicklistItemsToRemove; i++) {
            
            systemsPicklistPage.clickTrashCanIcon(rowNumberToDelete);

        };

        let lastRowNumberToDelete = 2;

        // delete last non-PEX picklist
        systemsPicklistPage.clickTrashCanIcon(lastRowNumberToDelete);

        if (saveOrCancel === 'save') {

            systemsPicklistPage.clickSaveSystemButton();

        } else if (saveOrCancel === 'cancel') {

            systemsPicklistPage.clickCancelAddSystemButton();

        };        
        
    };

    public verifyAddSystemDeletePicklist(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let result = [];

        result[0] = systemsPicklistPage.returnPEXCrimpExpansionPlasticFittingsAddedPicklist();
        result[1] = systemsPicklistPage.returnPEXCrimpExpansionBrassFittingsAddedPicklist();

        return result;

    };

    public addSystemCancel(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        this.commonStepsToAddSystem();

        // this causes the screen to scroll to the bottom of the page
        browser.executeScript('window.scrollTo(0,10000)');

        systemsPicklistPage.clickCancelAddSystemButton();

    };

    public verifyAddSystemCancel(): any {

        let systemsPicklistPage = new SystemsPicklistPage();


        let result = [];
        
        result[0] = systemsPicklistPage.countOfAllStaticEstimateNames();

        result[1] = systemsPicklistPage.returnJobItemsSystemDisplayed();

        return result;

    };

    public addSystemChangePicklist(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        this.commonStepsToAddSystem();

        systemsPicklistPage.selectCondensedWaterAddSystem();

        let rowNumber = 0;
        systemsPicklistPage.clickPickListDropdownEditorIcon(rowNumber);

        systemsPicklistPage.selectCopperTypeL955SolderedPicklistDropdown();

        systemsPicklistPage.clickSaveButton();

    };

    public verifyAddSystemChangePicklist(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let result = systemsPicklistPage.returnCopperTypeL955SolderedAddedPicklist();

        return result;

    };

    public addSystemAddPicklist(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        this.commonStepsToAddSystem();

        systemsPicklistPage.selectSteamCondensateAddSytem();

        systemsPicklistPage.clickAddPicklistButton();

        let rowNumber = 2;
        systemsPicklistPage.clickPickListDropdownEditorIcon(rowNumber);

        systemsPicklistPage.selectForgedSteel3000ThreadedPicklistDropdown();

        systemsPicklistPage.clickSaveButton();

    };

    public verifyAddSystemAddPicklist(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let result = systemsPicklistPage.returnforgedSteel3000ThreadedAddedPicklist();

        return result;

    };

    private commonStepsToCreateSystem(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        this.commonStepsToAddSystem();

        systemsPicklistPage.clickCreateNewSystemButton();

        let name = 'Test System Name';
        systemsPicklistPage.enterNameTextBoxCreateNewSystem(name);

        // click US and then Metric - to make sure both work
        systemsPicklistPage.selectUSCustomaryUnitsFeetInchesRadioButton();
        systemsPicklistPage.selectMetricCentimetersMetersRadioButton();        

    };

    public addSystemCreateSystemSave(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        this.commonStepsToCreateSystem();

        systemsPicklistPage.clickSaveSystemButtonCreateNewSystem();

        systemsPicklistPage.clickAddPicklistButton();

        let rowNumber = 0;
        systemsPicklistPage.clickPickListDropdownEditorIcon(rowNumber);

        systemsPicklistPage.selectCopperTypeL955SolderedPicklistDropdown();

        systemsPicklistPage.clickSaveSystemButton();

    };

    public verifyAddSystemCreateSystemSave(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let result = [];

        result[0] = systemsPicklistPage.returnTestSystemNameSystemDisplayed();
        result[1] = systemsPicklistPage.returnCopperTypeL955SolderedAddedPicklist();

        return result;

    };

    public addSystemCreateSystemCancel(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        this.commonStepsToCreateSystem();

        systemsPicklistPage.clickSaveSystemButtonCreateNewSystem();

        systemsPicklistPage.clickCancelAddSystemButton();

    };

    public verifyAddSystemCreateSystemCancel(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let result = [];
        
        result[0] = systemsPicklistPage.countOfAllStaticEstimateNames();
        result[1] = systemsPicklistPage.returnJobItemsSystemDisplayed();

        return result;

    };

    public addSystemCreateSystemMissingInfo(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        this.commonStepsToAddSystem();

        systemsPicklistPage.clickCreateNewSystemButton();

        systemsPicklistPage.clickSaveSystemButtonCreateNewSystem();

    };

    public verifyAddSystemCreateSystemMissingInfo(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let result = [];

        result[0] = systemsPicklistPage.returnSystemNameIsRequiredNewSystem();
        result[1] = systemsPicklistPage.returnUnitsIsRequiredNewSystem();

        return result;

    };

    public addSystemNextBeginTakeoff(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        this.addSystem();

        systemsPicklistPage.clickNextBeginTakeoffButton();


    };

    public verifyAddSystemNextBeginTakeoff(): any {

        let takeoffSideMenuPage = new TakeoffSideMenuPage();        

        let result = takeoffSideMenuPage.getTextFromStartTakeoffButton();

        return result;

    };

    public addSystemDeletePicklistCancel(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let cancelPicklist = 'cancel';
        
        this.addSystemDeletePicklist(cancelPicklist);

        systemsPicklistPage.clickAddSystemsButton();

        systemsPicklistPage.selectHeatingHotWaterReturnAddSystem();        

    };

    public verifyAddSystemDeletePicklistCancel(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let result = [];

        let rowNumber = 1;
        let numberOfPicklistItems = 7;

        for (let i = 0; i < numberOfPicklistItems; i++) {        
            
            result[i] = systemsPicklistPage.returnSpecificPicklistItem(rowNumber);
            
            rowNumber++;

        };

        return result;

    };

    public commonStepsToRemoveSystem(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        this.commonStepsToAddSystem();

        systemsPicklistPage.selectPotableWaterColdAddSystem();

        // this causes the screen to scroll to the bottom of the page
        browser.executeScript('window.scrollTo(0,10000)');

        systemsPicklistPage.clickRemoveThisSystemButton();

    };

    public addSystemRemoveSystem(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        this.commonStepsToRemoveSystem();

        systemsPicklistPage.clickRemoveSystemOnPopupButton()

    };

    public verifyAddSystemRemoveSystem(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let result = [];

        result[0] = systemsPicklistPage.countOfAllStaticEstimateNames();

        result[1] = systemsPicklistPage.returnJobItemsSystemDisplayed();

        return result;
    };

    public addSystemCancelRemoveSystem(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        this.commonStepsToRemoveSystem();

        systemsPicklistPage.clickCancelRemoveSystemOnPopupButton();

        systemsPicklistPage.clickSaveSystemButton();

    };

    public verifyAddSystemCancelRemoveSystem(): any {
        
        let result = this.verifyAddSystem();

        return result;

    };

    public addSystemEditSystemCancel(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let rowNumber = 0;

        systemsPicklistPage.clickEditPencilIcon(rowNumber);

        let name = 'New Name'
        systemsPicklistPage.changeTextOnSystemNameEditField(name);

        // this causes the screen to scroll to the bottom of the page
        browser.executeScript('window.scrollTo(0,10000)');

        systemsPicklistPage.clickCancelAddSystemButton();        

    };

    public verifyAddSystemEditSystemCancel(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let result = systemsPicklistPage.returnPotableWaterColdSystemDisplayed();

        return result;

    };
 
}; // end SystemsHelper