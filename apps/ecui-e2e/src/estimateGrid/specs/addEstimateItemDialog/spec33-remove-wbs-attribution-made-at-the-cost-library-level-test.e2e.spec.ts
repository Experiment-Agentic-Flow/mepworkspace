import { loginIfUserIsNotAlreadyLoggedIn } from '../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../leftNavigationPanel/pages/left-navigation.page';
import { EstimateGridPage } from '../../pages/estimate-grid.page';
import { AddEstimateItemDialogPage } from '../../pages/add-item-to-estimate-dialog.page';
import { DeleteEstimatesUtil } from '../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { WBSServiceUtil } from '../../../serviceHelper/wbs-service-helper.util';
import { WBSGlobals } from '../../../globals/wbs-global';
import { DeleteAllLibrariesUtil } from '../../../costLibraryCards/utils/delete-all-libraries-helper.util';
import { DeleteAllUserDefinedWBSesUtil } from '../../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util';
import { CreateNewWBSUtil } from '../../../wbsCreationWizard/utils/create-wbs-helper.util';
import { browser, protractor } from 'protractor';
import { EstimateServiceUtil } from '../../../serviceHelper/estimate-service-helper.util';
import { EstimateCreationGlobals } from '../../../globals/estimate-creation-global';
import { async } from 'q';
import { AddEstimateItemDialogGlobals } from '../../../globals/add-estimate-item-dialog-global';

const leftNavigationPage = new LeftNavigationPage();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateGridPage = new EstimateGridPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const wbsServiceUtil = new WBSServiceUtil();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const estimateServiceUtil = new EstimateServiceUtil();

const jsonCommon = require('../../../common/testData/data.json');

describe('Remove WBS attribution', () => {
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
    await addEstimateItemDialogPage.selectAnItemInTakeoffPane(0);
    await addEstimateItemDialogPage.clickAddAttributesButton();
    await addEstimateItemDialogPage.selectAnAttributeFromAttributesList(jsonCommon.sampleCLAndWBSes.wbses[0]);
    await addEstimateItemDialogPage.clickWBSAttributeRowChevronIcon();
    await addEstimateItemDialogPage.getSelectedMinorCodeFromLeftPane();
  });

  afterAll(async () => {
    await addEstimateItemDialogPage.clickCancelButton();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it('Test01 - In the Add Attributes section, the WBS level choices should be prepopulated for those WBSes that are attributed to the takeoff item at the cost library level', async () => {
    const selectedMinor = AddEstimateItemDialogGlobals.selectedWBSMinor.replace('- ', '');
    const workBreakdownMinorCodeWBSAttribute = await addEstimateItemDialogPage.getWBSAttributeTitleCollapsedState(0);
    const results = await workBreakdownMinorCodeWBSAttribute.split(': > ');
    expect(await results[1]).toBe(selectedMinor);
  });
});
