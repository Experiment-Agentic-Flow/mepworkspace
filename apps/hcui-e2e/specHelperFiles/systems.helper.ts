import { browser, by, element, $, $$ } from 'protractor/built'; 
import { SystemsPicklistPage } from '../../../common_e2e_files/pages/picklists/systems-picklist.page';
import { UploadDrawingsPage } from '../../../common_e2e_files/pages/drawings/upload-drawings.page';


 
export class SystemsHelper {
    
    
    public addSystem(): any {

        let uploadDrawingsPage = new UploadDrawingsPage();
        let systemsPicklistPage = new SystemsPicklistPage();

        uploadDrawingsPage.clickNextSelectSystemsButton();

        systemsPicklistPage.clickAddSystemsButton();

        systemsPicklistPage.selectPotableWaterColdDropdownItem();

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
 
}; // end SystemsHelper