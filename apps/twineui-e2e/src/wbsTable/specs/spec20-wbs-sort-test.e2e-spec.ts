import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { WBSService } from "../util/wbs-service-helper.util";
import { DeleteAllLibrariesUtil } from "../../costLibraryCards/utils/delete-all-libraries-helper.util";
import { DeleteAllUserDefinedWBSesUtil } from "../../systemLevelTable/utils/delete-all-user-defined-wbses-helper.util";
import { CreateNewWBSUtil } from "../../wbsCreationWizard/utils/create-wbs-helper.util";
import { WBSItemsPage } from "../pages/wbs-items.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { WBSGlobals } from "../../globals/wbs-global";
import { browser, protractor } from "protractor";
import { NavigateToSLTFromWBSUtil } from "../util/navigation-helper.util";

const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const deleteAllUserDefinedWBSesUtil = new DeleteAllUserDefinedWBSesUtil();
const createNewWBSUtil = new CreateNewWBSUtil();
const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToSLTFromWBSUtil = new NavigateToSLTFromWBSUtil();

describe("WBS Sort", () => {

    beforeAll(async () => {
      await loginIfUserIsNotAlreadyLoggedIn();
      await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
      await deleteAllUserDefinedWBSesUtil.deleteAllUserDefinedWBSes();
      await createNewWBSUtil.createNewWBS(7);
      await wbsItemsPage.addMultipleChildrenUnderEachParentLevel(5, 2, 5);
      await wbsItemsPage.getWorkBreakDownsThatBelongsToASpecificWBSTypeUnderAWBSHeader(WBSGlobals.wbsName, 1);
      await wbsItemsPage.getChildWorkBreakDownsUnderAParent(WBSGlobals.wbsName, 1, 0);
      await wbsItemsPage.sortWBS(WBSGlobals.workBreakdownsOfSpecificWBSType);
      await navigateToSLTFromWBSUtil.clickBreadcrumb();
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    });

    afterAll(async () => {
      await wbsItemsPage.clickWBSHierarchyDeleteConfModalCancelButton();
      await leftNavigationPage.selectCostLibrariesFromLeftNav();
    });

    it("Test01 - Make sure that the parent work breakdowns are sorted in the ascending order", async () => {
      await wbsItemsPage.getParentWorkBreakdownsFromTheUI();
      expect(await WBSGlobals.parentWorkBreakdownsFromTheUI).toEqual(WBSGlobals.sortedWorkBreakdownsList);
    });

    it("Test02 - Make sure that the children work breakdowns under a parent is sorted in the ascending order", async () => {
      await wbsItemsPage.sortWBS(WBSGlobals.childWorkBreakdowns);
      await wbsItemsPage.getChildrenWorkBreakdownsUnderAParentFromTheUI(5);
      expect(await WBSGlobals.childrenWorkBreakdownsFromTheUI).toEqual(WBSGlobals.sortedWorkBreakdownsList);
    });
});