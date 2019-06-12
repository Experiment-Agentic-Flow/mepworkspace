import { browser, by, element, $, $$ } from 'protractor/built'; 
import { SystemsPicklistPage } from '../../../common_e2e_files/pages/picklists/systems-picklist.page';
import { UploadDrawingsPage } from '../../../common_e2e_files/pages/drawings/upload-drawings.page';


 
export class SystemsHelper {

    private commonStepsToAddSystem(): any {

        let uploadDrawingsPage = new UploadDrawingsPage();
        let systemsPicklistPage = new SystemsPicklistPage();

        uploadDrawingsPage.clickNextSelectSystemsButton();

        systemsPicklistPage.clickAddSystemsButton();

        systemsPicklistPage.selectPotableWaterColdDropdownItem();

    };
    
    
    public addSystem(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        this.commonStepsToAddSystem();

        // this causes the screen to scroll to the bottom of the page
        browser.executeScript('window.scrollTo(0,10000)');

        systemsPicklistPage.clickSaveSystemButton();

    };

    public verifyAddSystem(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let result = systemsPicklistPage.returnPotableWaterColdResult();

        return result;

    };
    
    public verifyPicklistCopperTypeLPressResult(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let result = systemsPicklistPage.returnPicklistCopperTypeLPressResult();

        return result;

    };

    public addSystemColor(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        systemsPicklistPage.clickPotableWaterCold();

        systemsPicklistPage.clickColorSelectorPotableWaterColdLightBlue();

        systemsPicklistPage.clickColorSelectorNavyBlue();

        // this causes the screen to scroll to the bottom of the page
        browser.executeScript('window.scrollTo(0,10000)');

        systemsPicklistPage.clickSaveButton();
        
    };

    public verifyAddSystemColor(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let result = systemsPicklistPage.returnColorSelectorPotableWaterColdNavyBlue();

        return result;
    };

    public addSystemRename(name): any {

        let systemsPicklistPage = new SystemsPicklistPage();
        
        systemsPicklistPage.clickPotableWaterCold();
        
        systemsPicklistPage.changeTextOnSystemNameEditField(name);

        // this causes the screen to scroll to the bottom of the page
        browser.executeScript('window.scrollTo(0,10000)');

        systemsPicklistPage.clickSaveButton();

    };

    public verifyAddSystemRename(): any {

        return this.verifyAddSystem();

    };

    public addSystemDeletePicklist(): any {

        let systemsPicklistPage = new SystemsPicklistPage();
        let uploadDrawingsPage = new UploadDrawingsPage();

        uploadDrawingsPage.clickNextSelectSystemsButton();

        systemsPicklistPage.clickAddSystemsButton();

        systemsPicklistPage.selectHeatingHotWaterReturnDropdownItem();

        let rowNumberToDelete = 0;
        let numberOfPicklistItemsToRemove = 4;

        // loop through and delete first 4 non-PEX picklists
        for (let i = 0; i < numberOfPicklistItemsToRemove; i++) {
            
            systemsPicklistPage.clickTrashCanIcon(rowNumberToDelete);

        };

        let lastRowNumberToDelete = 2;

        // delete last non-PEX picklist
        systemsPicklistPage.clickTrashCanIcon(lastRowNumberToDelete);

        systemsPicklistPage.clickSaveSystemButton();
        
    };

    public verifyAddSystemDeletePicklist(): any {

        let systemsPicklistPage = new SystemsPicklistPage();

        let arrayOfPickLists = [];

        arrayOfPickLists[0] = systemsPicklistPage.returnPEXCrimpExpansionPlasticFittingsPicklistDropdown();
        arrayOfPickLists[1] = systemsPicklistPage.returnPEXCrimpExpansionBrassFittingsPicklistDropdown();

        return arrayOfPickLists;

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

        return systemsPicklistPage.potableWaterCold.isPresent();

    };
 
}; // end SystemsHelper