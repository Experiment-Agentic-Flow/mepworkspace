import { loginIfUserIsNotAlreadyLoggedIn } from '../../../../common/utils/login-helper.util';
import { LeftNavigationPage } from '../../../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../../../estimateCreationWizard/utils/create-estimate-helper.util';
import { EstimateRightPanelPage } from '../../../pages/right-panel.page';
import { EstimateWBSLandingPage } from '../../../pages/estimate-wbs-landing.page';
import { DeleteEstimatesUtil } from '../../../../estimateLandingPage/utils/delete-estimate-helper.util';
import { CreateEstimateWBSUtil } from '../../../utils/create-estimate-wbs-helper.util';
import { EstimateWBSGlobals } from '../../../../globals/estimate-wbs-globals';
import { WBSItemsPage } from "../../../../wbsTable/pages/wbs-items.page";
import { WBSGlobals } from "../../../../globals/wbs-global";
import { brotliCompress } from 'zlib';
import { browser } from 'protractor';
import { EstimateWBSCreationPage } from '../../../pages/estimate-wbs-creation.page';
import { WBSServiceUtil } from '../../../../serviceHelper/wbs-service-helper.util';

const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const createEstimateWBSUtil = new CreateEstimateWBSUtil();
const estimateRightPanelPage = new EstimateRightPanelPage();
const estimateWBSLandingPage = new EstimateWBSLandingPage();
const deleteEstimatesUtil = new DeleteEstimatesUtil();
const wbsItemsPage = new WBSItemsPage();
const estimateWbsCreationPage = new EstimateWBSCreationPage();
const wbsServiceUtil = new WBSServiceUtil();

describe('Estimate WBS Sort', () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await estimateRightPanelPage.clickEstimateWBSIconFromRightPanel();
    await createEstimateWBSUtil.createNewEstimateWBS(3);
    await wbsItemsPage.addMultipleChildrenUnderEachParentLevel(5, 2, 5);
    await wbsServiceUtil.getWorkBreakdownsByWBSTypeIndex(EstimateWBSGlobals.estimateWBSName, 1);
    await wbsServiceUtil.extractWorkBreakdownCodeAndDescriptionFromArrElement(WBSGlobals.workBreakdownsOfSpecificWBSType[2]);
    await wbsServiceUtil.getChildWorkBreakdownsThatBelongToAParentWorkBreakdownCode(EstimateWBSGlobals.estimateWBSName, 1, WBSGlobals.workBreakdownCodeAndDes[0]);
    await estimateWBSLandingPage.clickEstimateWBSBreadcrumb();
    await estimateWbsCreationPage.clickEstimateWBSByIndex(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await deleteEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Make sure that the parent level estimate work breakdowns are sorted in the ascending order", async () => {
    await wbsItemsPage.getParentWorkBreakdownsFromTheUI();
    expect(await WBSGlobals.parentWorkBreakdownsFromTheUI).toEqual(WBSGlobals.workBreakdownsOfSpecificWBSType);
  });

  it("Test02 - Make sure that all the children under a parent estimate work breakdown is sorted in the ascending order", async () => {
    await wbsItemsPage.getChildrenWorkBreakdownsUnderAParentFromTheUI(5, WBSGlobals.workBreakdownCodeAndDes[0]);
    expect(await WBSGlobals.childrenWorkBreakdownsFromTheUI).toEqual(WBSGlobals.childWorkBreakdowns);
  });

});
