import { SystemsPicklistPage } from '../../../common_e2e_files/pages/picklists/systems-picklist.page';
import { TakeoffSideMenuPage } from '../../../common_e2e_files/pages/takeoff/takeoff-side-menu.page';
import { UploadDrawingsPage } from '../../../common_e2e_files/pages/drawings/upload-drawings.page';

export var _systemsPicklistPage: SystemsPicklistPage = new SystemsPicklistPage();
export var _takeoffSideMenuPage: TakeoffSideMenuPage = new TakeoffSideMenuPage();
export var _uploadDrawingsPage: UploadDrawingsPage = new UploadDrawingsPage();
 
export class SystemsHelper {

    private async commonStepsToAddSystem(): Promise<any> {
        await _uploadDrawingsPage.clickNextScheduleItemsButton();
        await _uploadDrawingsPage.clickNextSelectSystemsButton();
        await _systemsPicklistPage.clickAddSystemsButton();
    };
    
    public async addSystem(): Promise<any> {
        await this.commonStepsToAddSystem();
        await _systemsPicklistPage.selectPotableWaterColdAddSystem();
        await _systemsPicklistPage.clickCreateNewSystemButton();
        await _systemsPicklistPage.clickAddThisSystemButton();
    };

    public async addSystemColor(): Promise<any> {
        await _systemsPicklistPage.clickEditPencilIcon(0);
        await _systemsPicklistPage.clickColorDisplayedPotableWaterColdSystem();
        await _systemsPicklistPage.clickColorSelectorPopupNavyBlue();
        await _systemsPicklistPage.clickAddThisSystemButton();        
    };

    public async addSystemRename(name): Promise<any> {
        await _systemsPicklistPage.waitForMepBusySpinner();
        await _systemsPicklistPage.clickEditPencilIcon(0);        
        await _systemsPicklistPage.changeTextOnSystemNameEditField(name);
        await _systemsPicklistPage.clickSaveChangesButton();
    };

    public async addSystemDeletePicklist(saveOrCancel): Promise<any> {
        await this.commonStepsToAddSystem();
        await _systemsPicklistPage.selectHeatingHotWaterReturnAddSystem();
        await _systemsPicklistPage.clickCreateNewSystemButton();
        for (let i = 0; i < 5; i++) {            
            await _systemsPicklistPage.clickTrashCanIcon(0);
        };
        if (saveOrCancel === 'save') {
            await _systemsPicklistPage.clickAddThisSystemButton();
        } else if (saveOrCancel === 'cancel') {
            await _systemsPicklistPage.clickCancelAddSystemButton();
        };        
    };

    public async addSystemCancel(): Promise<any> {
        await this.commonStepsToAddSystem();
        await _systemsPicklistPage.clickCancelAddSystemButton();
    };

    public async addSystemChangePicklist(): Promise<any> {
        await this.commonStepsToAddSystem();
        await _systemsPicklistPage.selectCondenserWaterAddSystem();
        await _systemsPicklistPage.clickCreateNewSystemButton();
        await _systemsPicklistPage.clickPickListDropdownEditorIcon(0);
        await _systemsPicklistPage.selectCopperTypeL955SolderPicklistDropdown();
        await _systemsPicklistPage.clickAddThisSystemButton();
    };

    public async addSystemAddPicklist(): Promise<any> {
        await this.commonStepsToAddSystem();
        await _systemsPicklistPage.selectCondensateSteamAddSytem();
        await _systemsPicklistPage.clickCreateNewSystemButton();
        await _systemsPicklistPage.clickPickListDropdownEditorIcon(0);
        await _systemsPicklistPage.selectForgedSteel3000ThreadPicklistDropdown();
        await _systemsPicklistPage.clickAddThisSystemButton();
    };

    private async commonStepsToCreateSystem(): Promise<any> {
        await this.commonStepsToAddSystem();
        await _systemsPicklistPage.enterNameTextBoxCreateNewSystem('Test System Name');
        await _systemsPicklistPage.clickAddSystemXXXLink();
        await _systemsPicklistPage.clickCreateNewSystemButton();
    };

    public async addSystemCreateSystemSave(): Promise<any> {
        await this.commonStepsToCreateSystem();
        await _systemsPicklistPage.clickAddPicklistButton();
        await _systemsPicklistPage.clickPickListDropdownEditorIcon(0);
        await _systemsPicklistPage.selectCopperTypeL955SolderPicklistDropdown();
        await _systemsPicklistPage.clickAddThisSystemButton();
    };

    public async addSystemCreateSystemCancel(): Promise<any> {
        await this.commonStepsToCreateSystem();
        await _systemsPicklistPage.clickCancelAddSystemButton();
    };    

    public async addSystemNextBeginTakeoff(): Promise<any> {
        await this.addSystem();
        await _systemsPicklistPage.clickNextBeginTakeoffButton();
    };

    public async addSystemDeletePicklistCancel(): Promise<any> {
        await this.addSystemDeletePicklist('cancel');
        await _systemsPicklistPage.clickAddSystemsButton();
        await _systemsPicklistPage.selectHeatingHotWaterReturnAddSystem();
        await _systemsPicklistPage.clickCreateNewSystemButton();
    };

    public async verifyAddSystemDeletePicklistCancel(): Promise<any> {

        const systemsPicklistPage = new SystemsPicklistPage();

        let result = [];

        let rowNumber = 0;
        let numberOfPicklistItems = 8;

        for (let i = 0; i < numberOfPicklistItems; i++) {        
            
            result[i] = await systemsPicklistPage.returnSpecificPicklistItem(rowNumber);
            
            rowNumber++;

        };

        return result;

    };

    public async commonStepsToRemoveSystem(): Promise<any> {
        await this.commonStepsToAddSystem();
        await _systemsPicklistPage.selectPotableWaterColdAddSystem();        
        await _systemsPicklistPage.clickBtnCancelSystemButton();
    };

    public async addSystemRemoveSystem(): Promise<any> {
        await this.commonStepsToAddSystem();
        await _systemsPicklistPage.selectPotableWaterColdAddSystem();        
        await _systemsPicklistPage.clickCreateNewSystemButton();
        await _systemsPicklistPage.clickAddThisSystemButton();
        await _systemsPicklistPage.clickEditPencilIcon(0);
        await _systemsPicklistPage.clickRemoveThisSystemButton();        
        await _systemsPicklistPage.clickRemoveSystemOnPopupButton();
    };

    public async addSystemCancelRemoveSystem(): Promise<any> {
        await this.commonStepsToRemoveSystem();
    };

    public async addSystemEditSystemCancel(): Promise<any> {
        await _systemsPicklistPage.waitForMepBusySpinner();
        await _systemsPicklistPage.clickEditPencilIcon(0);
        await _systemsPicklistPage.changeTextOnSystemNameEditField('New Name');
        await _systemsPicklistPage.clickCancelAddSystemButton();
    };
     
}; // end SystemsHelper