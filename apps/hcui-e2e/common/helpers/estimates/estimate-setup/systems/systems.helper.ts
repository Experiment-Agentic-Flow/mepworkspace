import { browser } from 'protractor/built';
import { CompanySettings } from '../../../../../common/data-setup/company-settings/company-settings';
import { Estimate } from '../../../../../common/data-setup/estimates/estimate';
import * as PagesResources from '../../../../../common/resources/pages/pages.resources.json';
import { SystemsPage } from '../../../../../page-models/estimates/estimate-setup/systems/systems.page';
import { NavigationHelper } from '../../../common/navigation.helper';
import { CompanySettingsHelper } from '../../../company-settings/company-settings.helper';
// import { SystemsPicklistPage } from '../../../common_e2e_files/pages/picklists/systems-picklist.page';
// import { UploadDrawingsPage } from '../../../common_e2e_files/pages/drawings/upload-drawings.page';
// import { TakeoffSideMenuPage } from '../../../common_e2e_files/pages/takeoff/takeoff-side-menu.page';
// import { AnnotationHelper } from 'common_e2e_files/utils/annotationHelper.util';
import { EstimatesHelper } from '../../estimates.helper';

export class SystemsHelper {
  constructor() {
    this.EstimatesHelper = new EstimatesHelper();
  }

  EstimatesHelper: EstimatesHelper;

  public async EstimateSetupForNewSystem(region: string, industry: string, estimate: Estimate) {
    const companySettings = new CompanySettings(region, industry);
    await new CompanySettingsHelper().SetCompanySettings(companySettings);
    await this.EstimatesHelper.CreateFirstEstimate(estimate);
    await new NavigationHelper().DirectlyTo(PagesResources.EstimateSetup + PagesResources.Systems);
    await new SystemsPage().ClickAddNewSystemButton();
    await browser.sleep(15000);
  }

  // private async commonStepsToAddSystem(): Promise<any> {

  //     const uploadDrawingsPage = new UploadDrawingsPage();
  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     await uploadDrawingsPage.clickNextSelectSystemsButton();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickAddSystemsButton();
  //     await browser.sleep(5000);

  // };

  // public async addSystem(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     await this.commonStepsToAddSystem();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.selectPotableWaterColdAddSystem();

  //     // this causes the screen to scroll to the bottom of the page
  //     await browser.executeScript('window.scrollTo(0,10000)');

  //     await systemsPicklistPage.clickSaveSystemButton();
  //     await browser.sleep(6000);

  // };

  // public async verifyAddSystem(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let result = await systemsPicklistPage.returnPotableWaterColdSystemDisplayed();

  //     return await result;

  // };

  // public async verifyPicklistCopperTypeLPressResult(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let result = await systemsPicklistPage.returnCopperTypeLPressAddedPicklist();

  //     return await result;

  // };

  // public async addSystemColor(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let rowNumber = 0;
  //     await systemsPicklistPage.clickEditPencilIcon(rowNumber);
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickColorDisplayedPotableWaterColdSystem();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickColorSelectorPopupNavyBlue();

  //     // this causes the screen to scroll to the bottom of the page
  //     await browser.executeScript('window.scrollTo(0,10000)');

  //     await systemsPicklistPage.clickSaveButton();
  //     await browser.sleep(5000);

  // };

  // public async verifyAddSystemColor(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let result = await systemsPicklistPage.returnNewColorDisplayedPotableWaterColdNavyBlue();

  //     return await result;
  // };

  // public async addSystemRename(name): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let rowNumber = 0;
  //     await systemsPicklistPage.clickEditPencilIcon(rowNumber);
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.changeTextOnSystemNameEditField(name);
  //     await browser.sleep(5000);

  //     // this causes the screen to scroll to the bottom of the page
  //     await browser.executeScript('window.scrollTo(0,10000)');

  //     await systemsPicklistPage.clickSaveButton();
  //     await browser.sleep(5000);

  // };

  // public async verifyAddSystemRename(): Promise<any> {

  //     let result = await this.verifyAddSystem();

  //     return await result;

  // };

  // public async addSystemDeletePicklist(saveOrCancel): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     await this.commonStepsToAddSystem();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.selectHeatingHotWaterReturnAddSystem();
  //     await browser.sleep(5000);

  //     let rowNumberToDelete = 0;
  //     let numberOfPicklistItemsToRemove = 5;

  //     // loop through and delete first 4 non-PEX picklists
  //     for (let i = 0; i < numberOfPicklistItemsToRemove; i++) {

  //         await systemsPicklistPage.clickTrashCanIcon(rowNumberToDelete);
  //         await browser.sleep(5000);

  //     };

  //     if (saveOrCancel === 'save') {

  //         await systemsPicklistPage.clickSaveSystemButton();
  //         await browser.sleep(5000);

  //     } else if (saveOrCancel === 'cancel') {

  //         await systemsPicklistPage.clickCancelAddSystemButton();
  //         await browser.sleep(5000);

  //     };

  // };

  // public async verifyAddSystemDeletePicklist(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let result = [];

  //     result[0] = await systemsPicklistPage.returnPEXCrimpExpansionRingPlasticFittingsAddedPicklist();
  //     result[1] = await systemsPicklistPage.returnPEXCrimpExpansionRingBrassFittingsAddedPicklist();

  //     return await result;

  // };

  // public async addSystemCancel(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     await this.commonStepsToAddSystem();
  //     await browser.sleep(5000);

  //     // this causes the screen to scroll to the bottom of the page
  //     await browser.executeScript('window.scrollTo(0,10000)');

  //     await systemsPicklistPage.clickCancelAddSystemButton();
  //     await browser.sleep(5000);

  // };

  // public async verifyAddSystemCancel(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let result = [];

  //     result[0] = await systemsPicklistPage.countOfAllStaticEstimateNames();
  //     result[1] = await systemsPicklistPage.returnJobItemsSystemDisplayed();

  //     return result;

  // };

  // public async addSystemChangePicklist(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     await this.commonStepsToAddSystem();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.selectCondenserWaterAddSystem();
  //     await browser.sleep(5000);

  //     let rowNumber = 0;
  //     await systemsPicklistPage.clickPickListDropdownEditorIcon(rowNumber);
  //     await browser.sleep(10000);

  //     await systemsPicklistPage.selectCopperTypeL955SolderPicklistDropdown();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickSaveButton();
  //     await browser.sleep(5000);

  // };

  // public async verifyAddSystemChangePicklist(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let result = await systemsPicklistPage.returnCopperTypeL955SolderedAddedPicklist();

  //     return await result;

  // };

  // public async addSystemAddPicklist(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     await this.commonStepsToAddSystem();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.selectCondensateSteamAddSytem();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickAddPicklistButton();
  //     await browser.sleep(5000);

  //     let rowNumber = 2;
  //     await systemsPicklistPage.clickPickListDropdownEditorIcon(rowNumber);
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.selectForgedSteel3000ThreadPicklistDropdown();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickSaveButton();
  //     await browser.sleep(5000);

  // };

  // public async verifyAddSystemAddPicklist(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let result = await systemsPicklistPage.returnForgedSteel3000ThreadAddedPicklistt();

  //     return await result;

  // };

  // private async commonStepsToCreateSystem(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     await this.commonStepsToAddSystem();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickCreateNewSystemButton();
  //     await browser.sleep(5000);

  //     let name = 'Test System Name';
  //     await systemsPicklistPage.enterNameTextBoxCreateNewSystem(name);
  //     await browser.sleep(5000);

  // };

  // public async addSystemCreateSystemSave(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     await this.commonStepsToCreateSystem();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickSaveSystemButtonCreateNewSystem();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickAddPicklistButton();
  //     await browser.sleep(5000);

  //     let rowNumber = 0;
  //     await systemsPicklistPage.clickPickListDropdownEditorIcon(rowNumber);
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.selectCopperTypeL955SolderPicklistDropdown();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickSaveSystemButton();
  //     await browser.sleep(5000);

  // };

  // public async verifyAddSystemCreateSystemSave(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let result = [];

  //     result[0] = await systemsPicklistPage.returnTestSystemNameSystemDisplayed();
  //     result[1] = await systemsPicklistPage.returnCopperTypeL955SolderedAddedPicklist();

  //     return await result;

  // };

  // public async addSystemCreateSystemCancel(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     await this.commonStepsToCreateSystem();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickSaveSystemButtonCreateNewSystem();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickCancelAddSystemButton();
  //     await browser.sleep(5000);

  // };

  // public async verifyAddSystemCreateSystemCancel(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let result = [];

  //     result[0] = await systemsPicklistPage.countOfAllStaticEstimateNames();

  //     result[1] = await systemsPicklistPage.returnJobItemsSystemDisplayed();

  //     return await result;

  // };

  // public async addSystemCreateSystemMissingInfo(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     await this.commonStepsToAddSystem();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickCreateNewSystemButton();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickSaveSystemButtonCreateNewSystem();
  //     await browser.sleep(5000);

  // };

  // public async verifyAddSystemCreateSystemMissingInfo(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let result = await systemsPicklistPage.returnSystemNameIsRequiredNewSystem();

  //     return await result;

  // };

  // public async addSystemNextBeginTakeoff(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     await this.addSystem();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickNextBeginTakeoffButton();
  //     await browser.sleep(5000);

  // };

  // public async verifyAddSystemNextBeginTakeoff(): Promise<any> {

  //     const takeoffSideMenuPage = new TakeoffSideMenuPage();

  //     let result = await takeoffSideMenuPage.getTextFromStartTakeoffButton();

  //     return await result;

  // };

  // public async addSystemDeletePicklistCancel(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let cancelPicklist = 'cancel';

  //     await this.addSystemDeletePicklist(cancelPicklist);
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickAddSystemsButton();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.selectHeatingHotWaterReturnAddSystem();
  //     await browser.sleep(5000);

  // };

  // public async verifyAddSystemDeletePicklistCancel(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let result = [];

  //     let rowNumber = 1;
  //     let numberOfPicklistItems = 7;

  //     for (let i = 0; i < numberOfPicklistItems; i++) {

  //         result[i] = await systemsPicklistPage.returnSpecificPicklistItem(rowNumber);

  //         rowNumber++;

  //     };

  //     return await result;

  // };

  // public async commonStepsToRemoveSystem(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     await this.commonStepsToAddSystem();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.selectPotableWaterColdAddSystem();
  //     await browser.sleep(5000);

  //     // this causes the screen to scroll to the bottom of the page
  //     await browser.executeScript('window.scrollTo(0,10000)');
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickRemoveThisSystemButton();
  //     await browser.sleep(5000);

  // };

  // public async addSystemRemoveSystem(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     await this.commonStepsToRemoveSystem();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickRemoveSystemOnPopupButton();
  //     await browser.sleep(5000);

  // };

  // public async verifyAddSystemRemoveSystem(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let result = [];

  //     result[0] = await systemsPicklistPage.countOfAllStaticEstimateNames();

  //     result[1] = await systemsPicklistPage.returnJobItemsSystemDisplayed();

  //     return await result;

  // };

  // public async addSystemCancelRemoveSystem(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     await this.commonStepsToRemoveSystem();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickCancelRemoveSystemOnPopupButton();
  //     await browser.sleep(5000);

  //     await systemsPicklistPage.clickSaveSystemButton();
  //     await browser.sleep(5000);

  // };

  // public async verifyAddSystemCancelRemoveSystem(): Promise<any> {

  //     let result = await this.verifyAddSystem();

  //     return await result;

  // };

  // public async addSystemEditSystemCancel(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let rowNumber = 0;

  //     await systemsPicklistPage.clickEditPencilIcon(rowNumber);
  //     await browser.sleep(5000);

  //     let name = 'New Name'
  //     await systemsPicklistPage.changeTextOnSystemNameEditField(name);
  //     await browser.sleep(5000);

  //     // this causes the screen to scroll to the bottom of the page
  //     await browser.executeScript('window.scrollTo(0,10000)');

  //     await systemsPicklistPage.clickCancelAddSystemButton();
  //     await browser.sleep(5000);

  // };

  // public async verifyAddSystemEditSystemCancel(): Promise<any> {

  //     const systemsPicklistPage = new SystemsPicklistPage();

  //     let result = await systemsPicklistPage.returnPotableWaterColdSystemDisplayed();

  //     return await result;

  // };
} // end SystemsHelper
