import { browser, by, element, $, $$ } from 'protractor/built'; 
import { SystemsPicklistPage } from '../../../common_e2e_files/pages/picklists/systems-picklist.page';
import { UploadDrawingsPage } from '../../../common_e2e_files/pages/drawings/upload-drawings.page';


 
export class SystemsHelper {
    
    
    public addSystem(): any {

        let uploadDrawingsPage = new UploadDrawingsPage();
        let systemsPicklistPage = new SystemsPicklistPage();

        uploadDrawingsPage.clickNextSelectSystemsButton();

        systemsPicklistPage.clickAddSystemsButton();

        //browser.sleep(5000);

        systemsPicklistPage.selectPotableWaterColdDropdownItem();

        // this causes the screen to scroll to the bottom of the page
        browser.executeScript('window.scrollTo(0,10000)');

        systemsPicklistPage.clickSaveSystemButton();

        browser.sleep(10000);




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
 
}; // end SystemsHelper