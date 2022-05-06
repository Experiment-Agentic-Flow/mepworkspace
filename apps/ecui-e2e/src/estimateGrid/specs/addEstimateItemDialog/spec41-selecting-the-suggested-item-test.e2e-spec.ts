import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { WBSServiceUtil } from '../../../serviceHelper/wbs-service-helper.util';
import { browser, protractor } from 'protractor';
import { CreateNewWBSUtil } from '../../../wbsCreationWizard/utils/create-wbs-helper.util';
import { CreateNewLibraryUtil } from '../../../costLibraryCreationWizard/utils/create-new-library-helper.util';
import { ItemsPage } from '../../../itemsPage/pages/items-page.page';
import { CostLibraryCardsPage } from '../../../costLibraryCards/pages/cost-library-cards.page';
import { ItemsPageGlobals } from '../../../globals/items-page-global';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const wbsServiceUtil = new WBSServiceUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const costLibraryCardsPage = new CostLibraryCardsPage();

const jsonEstimateGridData = require('../../testData/data.json');
const jsonCommon = require('../../../common/testData/data.json');
const jsonAddEstimateItemDialogData = require('../../testData/add-estimate-item-dialog-data.json');

describe('Selecting the suggested item', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.enterValueIntoSearchTextInputField(
      jsonAddEstimateItemDialogData.searchTextInputAddDialog.itemCode
    );
    await addEstimateItemDialogPage.clickSearchButton();
    await addEstimateItemDialogPage.getSuggestedItems();
    await addEstimateItemDialogPage.getWBSMinorCodesUnderWhichSuggestedItemsAreListed();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - Clicking on a suggested item should add that item to the takeoff pane', async () => {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    expect(await addEstimateItemDialogPage.getTakeoffItemCodeDesc(0)).toBe(
      AddEstimateItemDialogGlobals.wbsMinorCodesUnderWhichSuggestedItemsAreListed[0] +
        ':' +
        AddEstimateItemDialogGlobals.suggestedItemsSearchDropdown[0]
    );
  });

  it('Test02 -  Selecting a suggested result should bring the search component back to its default state', async () => {
    expect(await addEstimateItemDialogPage.getExistingSearchTerm()).toBe('');
  })

  it('Test03 - If the selected heading has no CL items attributed to it then the middle pane should be blank', async () => {
    await addEstimateItemDialogPage.editTheSearchTerm(
      jsonAddEstimateItemDialogData.searchTextInputAddDialog.wbsMinorCodeToWhichNoItemsAttributed
    );
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    await addEstimateItemDialogPage.getCLItemsAttributedToASelectedMinor();
    expect(await addEstimateItemDialogPage.getCLItemDesFromMiddlePane()).toEqual(
      ItemsPageGlobals.itemsAttributedToAWBSMinor
    );
  });

  it('Test04 - All the CL items attributed to the selected heading should be populated in the middle pane', async () => {
    await addEstimateItemDialogPage.editTheSearchTerm(
      jsonAddEstimateItemDialogData.searchTextInputAddDialog.wbsMinorCodeWhichHasGotItems
    );
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    await addEstimateItemDialogPage.getCLItemsAttributedToASelectedMinor();
    expect(await addEstimateItemDialogPage.getCLItemDesFromMiddlePane()).toEqual(
      ItemsPageGlobals.itemsAttributedToAWBSMinor
    );
  });
});
