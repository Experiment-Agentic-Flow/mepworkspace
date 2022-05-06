import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { browser } from 'protractor';
import { protractor } from 'protractor/built/ptor';

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();

const jsonCommon = require('../../../common/testData/data.json');
const jsonAddEstimateItemDialogData = require('../../testData/add-estimate-item-dialog-data.json');

describe('Duplicate takeoff item modal - plus spinner validations', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
    await estimateGridPage.createNewEstimateAndClickAddItemsButton();
    await addEstimateItemDialogPage.selectACLFromCLDropDownList(jsonCommon.sampleCLAndWBSes.costLibrary);
    await addEstimateItemDialogPage.selectAWBSFromWBSDropDownList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(0);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.selectAnItemFromTheMiddlePaneByDoubleClickingOnIt(0);
    await addEstimateItemDialogPage.clickDuplicateIconByTakeoffItemIndex(0);
    await addEstimateItemDialogPage.incrementDuplicateTakeoffItemCountFrom1To10();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButtonTakeoffItemDuplicateModal();
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - If the user tries to increment the spinner count beyond 10 by clicking on the plus spinner, then \"This field must be a number from 1 to 10\" error string should be displayed', async () => {
    await addEstimateItemDialogPage.clickPlusSpinner();
    expect(await addEstimateItemDialogPage.getDuplicateTakeoffItemSpinnerControlErrorString()).toBe(jsonAddEstimateItemDialogData.errorString.duplicateTakeoffItemSpinnerCOntrolTextInput);
  });

  it('Test02 - Duplicate button should be in the disabled state when \"This field must be a number from 1 to 10\" error string is displayed', async () => {
    expect(await addEstimateItemDialogPage.isDuplicateButtonDuplicateTakeoffItemModalEnabled()).toBe(false);
  });

});