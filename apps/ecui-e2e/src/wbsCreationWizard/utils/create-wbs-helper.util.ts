import { WBSCreationPage } from "../pages/wbs-creation.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { NavigateToSLTFromWBSUtil } from "../../wbsTable/util/navigation-helper.util";
import { WBSItemsPage } from "../../wbsTable/pages/wbs-items.page";
import { WBSGlobals } from "../../globals/wbs-global";
import { EstimateRightPanelPage } from "../../estimateGrid/pages/right-panel.page";

const wbsCreationPage = new WBSCreationPage();
const systemLevelTablePage = new SystemLevelTablePage();
const navigateToSLTFromWBSUtil = new NavigateToSLTFromWBSUtil();
const wbsItemsPage = new WBSItemsPage();
const estimateRightPanelPage = new EstimateRightPanelPage();

export class CreateNewWBSUtil {

  public async createNewWBS(levelsToBeApplied: number) {
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
    await wbsCreationPage.editWBSName();
    await wbsCreationPage.editWBSHierarchyLevels(levelsToBeApplied);
    await wbsCreationPage.getExistingWBSLevelNamesList();
    await wbsCreationPage.clickCreateButton();
  };

  public async createNewWBSAndEnableTableSharing(levelsToBeApplied: number, setsToBeDefined: number = 0, noOfChildsToBeAddedUnderAParent: number = 0) {

    await systemLevelTablePage.wbsTableNames.count().then(async (wbsTablesCount) => {
      if (wbsTablesCount <= 2) {
        for (let i = wbsTablesCount; i < 3; i++) {
          await this.createNewWBS(levelsToBeApplied);
          await wbsItemsPage.addMultipleChildrenUnderEachParentLevel(setsToBeDefined, levelsToBeApplied, noOfChildsToBeAddedUnderAParent);
          await wbsItemsPage.getCodeDescription(0);
          await wbsItemsPage.clickGearIcon();
          await wbsItemsPage.clickTableSharingToggle();
          await navigateToSLTFromWBSUtil.clickBreadcrumb();
        };
      }
    });
  };

  public async createRequiredNoOfWBSesAndEnableTableSharing(noOfWBSes: number, levelsToBeApplied: number, setsToBeDefined: number = 1, noOfChildsToBeAddedUnderAParent: number = 1) {
    for (let i = 0; i < noOfWBSes; i++) {
      await this.createNewWBS(levelsToBeApplied);
      await wbsItemsPage.addMultipleChildrenUnderEachParentLevel(setsToBeDefined, levelsToBeApplied, noOfChildsToBeAddedUnderAParent);
      await wbsItemsPage.clickGearIcon();
      await wbsItemsPage.clickTableSharingToggle();
      await navigateToSLTFromWBSUtil.clickBreadcrumb();
    };
  };

};