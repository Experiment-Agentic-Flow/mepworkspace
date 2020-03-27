import { browser, by, element, $, $$ } from 'protractor/built'; 
import { SystemsPicklistPage } from '../../../common_e2e_files/pages/picklists/systems-picklist.page';
import { UploadDrawingsPage } from '../../../common_e2e_files/pages/drawings/upload-drawings.page';
import { TakeoffSideMenuPage } from '../../../common_e2e_files/pages/takeoff/takeoff-side-menu.page';



 
export class SystemsHelper {

    private async commonStepsToAddSystem(): Promise<any> {

        const uploadDrawingsPage = new UploadDrawingsPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        await uploadDrawingsPage.clickNextSelectSystemsButton();

        await systemsPicklistPage.clickAddSystemsButton();

    };
    
    
    public async addSystem(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToAddSystem();

        await systemsPicklistPage.selectPotableWaterColdAddSystem();

        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');

        await systemsPicklistPage.clickSaveSystemButton();

    };

    public async verifyAddSystem(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        let result = await systemsPicklistPage.returnPotableWaterColdSystemDisplayed();

        return result;

    };
    
    public async verifyPicklistCopperTypeLPressResult(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        let result = await systemsPicklistPage.returnCopperTypeLPressAddedPicklist();

        return result;

    };

    public async addSystemColor(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();      
       
        let rowNumber = 0;
        await systemsPicklistPage.clickEditPencilIcon(rowNumber);

        await systemsPicklistPage.clickColorDisplayedPotableWaterColdSystem();

        await systemsPicklistPage.clickColorSelectorPopupNavyBlue();

        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');
        
        await systemsPicklistPage.clickSaveButton();
        
    };

    public async verifyAddSystemColor(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        let result = await systemsPicklistPage.returnNewColorDisplayedPotableWaterColdNavyBlue();

        return result;
    };

    public async addSystemRename(name): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();
        
        let rowNumber = 0;
        await systemsPicklistPage.clickEditPencilIcon(rowNumber);
        
        await systemsPicklistPage.changeTextOnSystemNameEditField(name);

        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');

        await systemsPicklistPage.clickSaveButton();

    };

    public async verifyAddSystemRename(): Promise<any> {

        let result = await this.verifyAddSystem();

        return result;

    };

    public async addSystemDeletePicklist(saveOrCancel): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToAddSystem();

        await systemsPicklistPage.selectHeatingHotWaterReturnAddSystem();

        let rowNumberToDelete = 0;
        let numberOfPicklistItemsToRemove = 5;

        // loop through and delete first 4 non-PEX picklists
        for (let i = 0; i < numberOfPicklistItemsToRemove; i++) {
            
            await systemsPicklistPage.clickTrashCanIcon(rowNumberToDelete);

        };

        if (saveOrCancel === 'save') {

            await systemsPicklistPage.clickSaveSystemButton();

        } else if (saveOrCancel === 'cancel') {

            await systemsPicklistPage.clickCancelAddSystemButton();

        };        
        
    };

    public async verifyAddSystemDeletePicklist(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        let result = [];

        result[0] = await systemsPicklistPage.returnPEXCrimpExpansionRingPlasticFittingsAddedPicklist();
        result[1] = await systemsPicklistPage.returnPEXCrimpExpansionRingBrassFittingsAddedPicklist();

        return result;

    };

    public async addSystemCancel(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToAddSystem();

        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');

        await systemsPicklistPage.clickCancelAddSystemButton();

    };

    public async verifyAddSystemCancel(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        let result = [];

        result[0] = await systemsPicklistPage.countOfAllStaticEstimateNames();
        result[1] = await systemsPicklistPage.returnJobItemsSystemDisplayed();        

        return result;

    };

    public async addSystemChangePicklist(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToAddSystem();

        await systemsPicklistPage.selectCondenserWaterAddSystem();

        let rowNumber = 0;
        await systemsPicklistPage.clickPickListDropdownEditorIcon(rowNumber);

        await systemsPicklistPage.selectCopperTypeL955SolderPicklistDropdown();

        await systemsPicklistPage.clickSaveButton();

    };

    public async verifyAddSystemChangePicklist(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        let result = await systemsPicklistPage.returnCopperTypeL955SolderedAddedPicklist();
        
        return result;

    };

    public async addSystemAddPicklist(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToAddSystem();

        await systemsPicklistPage.selectCondensateSteamAddSytem();

        await systemsPicklistPage.clickAddPicklistButton();

        let rowNumber = 2;
        await systemsPicklistPage.clickPickListDropdownEditorIcon(rowNumber);

        await systemsPicklistPage.selectForgedSteel3000ThreadPicklistDropdown();

        await systemsPicklistPage.clickSaveButton();

    };

    public async verifyAddSystemAddPicklist(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        let result = await systemsPicklistPage.returnForgedSteel3000ThreadAddedPicklistt();

        return result;

    };

    private async commonStepsToCreateSystem(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToAddSystem();

        await systemsPicklistPage.clickCreateNewSystemButton();

        let name = 'Test System Name';
        await systemsPicklistPage.enterNameTextBoxCreateNewSystem(name);

    };

    public async addSystemCreateSystemSave(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToCreateSystem();

        await systemsPicklistPage.clickSaveSystemButtonCreateNewSystem();

        await systemsPicklistPage.clickAddPicklistButton();

        let rowNumber = 0;
        await systemsPicklistPage.clickPickListDropdownEditorIcon(rowNumber);

        await systemsPicklistPage.selectCopperTypeL955SolderPicklistDropdown();

        await systemsPicklistPage.clickSaveSystemButton();

    };

    public async verifyAddSystemCreateSystemSave(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        let result = [];

        result[0] = await systemsPicklistPage.returnTestSystemNameSystemDisplayed();
        result[1] = await systemsPicklistPage.returnCopperTypeL955SolderedAddedPicklist();

        return result;

    };

    public async addSystemCreateSystemCancel(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToCreateSystem();

        await systemsPicklistPage.clickSaveSystemButtonCreateNewSystem();

        await systemsPicklistPage.clickCancelAddSystemButton();

    };

    public async verifyAddSystemCreateSystemCancel(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        let result = [];
                
        result[0] = await systemsPicklistPage.countOfAllStaticEstimateNames();
        
        result[1] = await systemsPicklistPage.returnJobItemsSystemDisplayed();

        return result;

    };

    public async addSystemCreateSystemMissingInfo(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToAddSystem();

        await systemsPicklistPage.clickCreateNewSystemButton();

        await systemsPicklistPage.clickSaveSystemButtonCreateNewSystem();

    };

    public async verifyAddSystemCreateSystemMissingInfo(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        let result = await systemsPicklistPage.returnSystemNameIsRequiredNewSystem();

        return result;

    };

    public async addSystemNextBeginTakeoff(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        await this.addSystem();

        await systemsPicklistPage.clickNextBeginTakeoffButton();


    };

    public async verifyAddSystemNextBeginTakeoff(): Promise<any> {
       
        const takeoffSideMenuPage = new TakeoffSideMenuPage();
        
        let result = await takeoffSideMenuPage.getTextFromStartTakeoffButton();

        return result;

    };

    public async addSystemDeletePicklistCancel(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        let cancelPicklist = 'cancel';
        
        await this.addSystemDeletePicklist(cancelPicklist);

        await systemsPicklistPage.clickAddSystemsButton();

        await systemsPicklistPage.selectHeatingHotWaterReturnAddSystem();

    };

    public async verifyAddSystemDeletePicklistCancel(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        let result = [];

        let rowNumber = 1;
        let numberOfPicklistItems = 7;

        for (let i = 0; i < numberOfPicklistItems; i++) {        
            
            result[i] = await systemsPicklistPage.returnSpecificPicklistItem(rowNumber);
            
            rowNumber++;

        };

        return result;

    };

    public async commonStepsToRemoveSystem(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToAddSystem();

        await systemsPicklistPage.selectPotableWaterColdAddSystem();

        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');

        await systemsPicklistPage.clickRemoveThisSystemButton();

    };

    public async addSystemRemoveSystem(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToRemoveSystem();
        
        await systemsPicklistPage.clickRemoveSystemOnPopupButton();

    };

    public async verifyAddSystemRemoveSystem(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        let result = [];

        result[0] = await systemsPicklistPage.countOfAllStaticEstimateNames();

        result[1] = await systemsPicklistPage.returnJobItemsSystemDisplayed();

        return result;

    };

    public async addSystemCancelRemoveSystem(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();        

        await this.commonStepsToRemoveSystem();

        await systemsPicklistPage.clickCancelRemoveSystemOnPopupButton();

        await systemsPicklistPage.clickSaveSystemButton();

    };

    public async verifyAddSystemCancelRemoveSystem(): Promise<any> {
        
        let result = await this.verifyAddSystem();

        return result;

    };

    public async addSystemEditSystemCancel(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        let rowNumber = 0;

        await systemsPicklistPage.clickEditPencilIcon(rowNumber);

        let name = 'New Name'
        await systemsPicklistPage.changeTextOnSystemNameEditField(name);

        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');

        await systemsPicklistPage.clickCancelAddSystemButton();

    };

    public async verifyAddSystemEditSystemCancel(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        let result = await systemsPicklistPage.returnPotableWaterColdSystemDisplayed();

        return result;

    };
 
}; // end SystemsHelper