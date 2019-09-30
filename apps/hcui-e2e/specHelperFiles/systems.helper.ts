import { browser, by, element, $, $$ } from 'protractor/built'; 
import { SystemsPicklistPage } from '../../../common_e2e_files/pages/picklists/systems-picklist.page';
import { UploadDrawingsPage } from '../../../common_e2e_files/pages/drawings/upload-drawings.page';
import { TakeoffSideMenuPage } from '../../../common_e2e_files/pages/takeoff/takeoff-side-menu.page';
import { AnnotationHelper } from 'common_e2e_files/utils/annotationHelper.util';



 
export class SystemsHelper {

    private async commonStepsToAddSystem(): Promise<any> {

        //let uploadDrawingsPage = await new UploadDrawingsPage();
        const uploadDrawingsPage = new UploadDrawingsPage();
        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        await uploadDrawingsPage.clickNextSelectSystemsButton();

        await systemsPicklistPage.clickAddSystemsButton();

    };
    
    
    public async addSystem(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToAddSystem();

        await systemsPicklistPage.selectPotableWaterColdAddSystem();

        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');

        await systemsPicklistPage.clickSaveSystemButton();

        await browser.sleep(6000);

    };

    public async verifyAddSystem(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        let result = await systemsPicklistPage.returnPotableWaterColdSystemDisplayed();

        return await result;

    };
    
    public async verifyPicklistCopperTypeLPressResult(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        let result = await systemsPicklistPage.returnCopperTypeLPressAddedPicklist();

        return await result;

    };

    public async addSystemColor(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        await browser.sleep(5000);      
       
        let rowNumber = 0;
        await systemsPicklistPage.clickEditPencilIcon(rowNumber);
        await browser.sleep(1000);

        await systemsPicklistPage.clickColorDisplayedPotableWaterColdSystem();
        await browser.sleep(1000);

        await systemsPicklistPage.clickColorSelectorPopupNavyBlue();

        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');
        
        await systemsPicklistPage.clickSaveButton();
        
    };

    public async verifyAddSystemColor(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        let result = await systemsPicklistPage.returnNewColorDisplayedPotableWaterColdNavyBlue();

        return await result;
    };

    public async addSystemRename(name): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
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

        return await result;

    };

    public async addSystemDeletePicklist(saveOrCancel): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToAddSystem();

        await systemsPicklistPage.selectHeatingHotWaterReturnAddSystem();

        let rowNumberToDelete = 0;
        let numberOfPicklistItemsToRemove = 5;

        // loop through and delete first 4 non-PEX picklists
        for (let i = 0; i < numberOfPicklistItemsToRemove; i++) {
            
            await systemsPicklistPage.clickTrashCanIcon(rowNumberToDelete);

        };

        //let lastRowNumberToDelete = 0;

        // delete last non-PEX picklist
        //systemsPicklistPage.clickTrashCanIcon(lastRowNumberToDelete);

        if (saveOrCancel === 'save') {

            await systemsPicklistPage.clickSaveSystemButton();

        } else if (saveOrCancel === 'cancel') {

            await systemsPicklistPage.clickCancelAddSystemButton();

        };        
        
    };

    public async verifyAddSystemDeletePicklist(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        let result = [];

        result[0] = await systemsPicklistPage.returnPEXCrimpExpansionRingPlasticFittingsAddedPicklist();
        result[1] = await systemsPicklistPage.returnPEXCrimpExpansionRingBrassFittingsAddedPicklist();

        return await result;

    };

    public async addSystemCancel(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToAddSystem();

        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');

        await systemsPicklistPage.clickCancelAddSystemButton();

    };

    public async verifyAddSystemCancel(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        //const result = await systemsPicklistPage.countOfAllStaticEstimateNames();
        let result = [];
        result[0] = await systemsPicklistPage.countOfAllStaticEstimateNames();
        result[1] = await systemsPicklistPage.returnJobItemsSystemDisplayed();
        
        //result[0] = await systemsPicklistPage.returnJobItemsSystemDisplayed();

        return result;
        //return Promise.all(result);

    };

    public async addSystemChangePicklist(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToAddSystem();

        await systemsPicklistPage.selectCondenserWaterAddSystem();

        let rowNumber = 0;
        await systemsPicklistPage.clickPickListDropdownEditorIcon(rowNumber);
        await browser.sleep(10000);
        await systemsPicklistPage.selectCopperTypeL955SolderPicklistDropdown();
        //await browser.sleep(10000);

        //await systemsPicklistPage.clickSaveButton();

    };

    public async verifyAddSystemChangePicklist(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        //let result = await systemsPicklistPage.returnCopperTypeL955SolderedAddedPicklist();
        let result = 'test';

        return await result;

    };

    public async addSystemAddPicklist(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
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

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        let result = await systemsPicklistPage.returnForgedSteel3000ThreadAddedPicklistt();

        return await result;

    };

    private async commonStepsToCreateSystem(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToAddSystem();

        await systemsPicklistPage.clickCreateNewSystemButton();

        let name = 'Test System Name';
        await systemsPicklistPage.enterNameTextBoxCreateNewSystem(name);

        // click US and then Metric - to make sure both work
        await systemsPicklistPage.selectUSCustomaryUnitsFeetInchesRadioButton();

        await systemsPicklistPage.selectMetricCentimetersMetersRadioButton();

    };

    public async addSystemCreateSystemSave(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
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

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        let result = [];

        result[0] = await systemsPicklistPage.returnTestSystemNameSystemDisplayed();
        result[1] = await systemsPicklistPage.returnCopperTypeL955SolderedAddedPicklist();

        return await result;

    };

    public async addSystemCreateSystemCancel(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToCreateSystem();

        await systemsPicklistPage.clickSaveSystemButtonCreateNewSystem();

        await systemsPicklistPage.clickCancelAddSystemButton();

    };

    public async verifyAddSystemCreateSystemCancel(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        let result = [];
                
        result[0] = await systemsPicklistPage.countOfAllStaticEstimateNames();
        
        result[1] = await systemsPicklistPage.returnJobItemsSystemDisplayed();

        return await result;

    };

    public async addSystemCreateSystemMissingInfo(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToAddSystem();

        await systemsPicklistPage.clickCreateNewSystemButton();

        await systemsPicklistPage.clickSaveSystemButtonCreateNewSystem();

    };

    public async verifyAddSystemCreateSystemMissingInfo(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        let result = [];

        result[0] = await systemsPicklistPage.returnSystemNameIsRequiredNewSystem();
        result[1] = await systemsPicklistPage.returnUnitsIsRequiredNewSystem();

        return result;

    };

    public async addSystemNextBeginTakeoff(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        await this.addSystem();

        await systemsPicklistPage.clickNextBeginTakeoffButton();


    };

    public async verifyAddSystemNextBeginTakeoff(): Promise<any> {

        //let takeoffSideMenuPage = await new TakeoffSideMenuPage();        
        const takeoffSideMenuPage = new TakeoffSideMenuPage();
        
        let result = await takeoffSideMenuPage.getTextFromStartTakeoffButton();

        return await result;

    };

    public async addSystemDeletePicklistCancel(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        let cancelPicklist = 'cancel';
        
        await this.addSystemDeletePicklist(cancelPicklist);

        await systemsPicklistPage.clickAddSystemsButton();

        await systemsPicklistPage.selectHeatingHotWaterReturnAddSystem();        

    };

    public async verifyAddSystemDeletePicklistCancel(): Promise<any> {

        let systemsPicklistPage = await new SystemsPicklistPage();

        let result = [];

        let rowNumber = 1;
        let numberOfPicklistItems = 7;

        for (let i = 0; i < numberOfPicklistItems; i++) {        
            
            result[i] = await systemsPicklistPage.returnSpecificPicklistItem(rowNumber);
            
            rowNumber++;

        };

        return await result;

    };

    public async commonStepsToRemoveSystem(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        console.log('Here111!!!!!!!!');
        await this.commonStepsToAddSystem();
        console.log('Here222!!!!!!!!');

        await systemsPicklistPage.selectPotableWaterColdAddSystem();
        console.log('Here333!!!!!!!!');

        // this causes the screen to scroll to the bottom of the page
        await browser.executeScript('window.scrollTo(0,10000)');
        console.log('Here444!!!!!!!!');

        await systemsPicklistPage.clickRemoveThisSystemButton();
        console.log('Here555!!!!!!!!');

    };

    public async addSystemRemoveSystem(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        await this.commonStepsToRemoveSystem();
        
        await systemsPicklistPage.clickRemoveSystemOnPopupButton();

    };

    public async verifyAddSystemRemoveSystem(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        let result = [];

        result[0] = await systemsPicklistPage.countOfAllStaticEstimateNames();

        result[1] = await systemsPicklistPage.returnJobItemsSystemDisplayed();

        return await result;

    };

    public async addSystemCancelRemoveSystem(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();        

        await this.commonStepsToRemoveSystem();

        await systemsPicklistPage.clickCancelRemoveSystemOnPopupButton();

        await browser.sleep(2000);
        await systemsPicklistPage.clickSaveSystemButton();

    };

    public async verifyAddSystemCancelRemoveSystem(): Promise<any> {
        
        let result = await this.verifyAddSystem();

        return await result;

    };

    public async addSystemEditSystemCancel(): Promise<any> {

        //let systemsPicklistPage = await new SystemsPicklistPage();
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

        //let systemsPicklistPage = await new SystemsPicklistPage();
        const systemsPicklistPage = new SystemsPicklistPage();

        let result = await systemsPicklistPage.returnPotableWaterColdSystemDisplayed();

        return await result;

    };
 
}; // end SystemsHelper