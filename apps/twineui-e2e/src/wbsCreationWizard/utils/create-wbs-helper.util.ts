import { WBSCreationPage } from "../pages/wbs-creation.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { NavigateToSLTFromWBSUtil } from "../../wbsTable/util/navigation-helper.util";
import { WBSItemsPage } from "../../wbsTable/pages/wbs-items.page";
import { WBSGlobals } from "../../globals/wbs-global";

const wbsCreationPage = new WBSCreationPage();
const systemLevelTablePage = new SystemLevelTablePage();
const navigateToSLTFromWBSUtil = new NavigateToSLTFromWBSUtil();
const wbsItemsPage = new WBSItemsPage();

export class CreateNewWBSUtil {

  public async createNewWBS(levelsToBeApplied: number) {
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
    await wbsCreationPage.editWBSName();
    await wbsCreationPage.editWBSHierarchyLevels(levelsToBeApplied);
    await wbsCreationPage.clickCreateButton();
  };

  public async createNewWBSAndEnableTableSharing(levelsToBeApplied: number, setsToBeDefined: number = 3, noOfChildsToBeAddedUnderAParent: number = 1): Promise<void> {

    await systemLevelTablePage.wbsTableNames.count().then(async (wbsTablesCount) => {
      if (wbsTablesCount <= 2) {
        for (let i = wbsTablesCount; i < 3; i++) {
          await systemLevelTablePage.clickNewTableButton();
          await systemLevelTablePage.selectWBSFromNewTable();
          await wbsCreationPage.editWBSName();
          await wbsCreationPage.editWBSHierarchyLevels(levelsToBeApplied);
          await wbsCreationPage.clickCreateButton();
          await wbsItemsPage.addMultipleChildrenUnderEachParentLevel(setsToBeDefined, levelsToBeApplied, noOfChildsToBeAddedUnderAParent);
          await navigateToSLTFromWBSUtil.clickBreadcrumb();
          await systemLevelTablePage.clickEnableDisableWBSTableSharing(2);
        };
      }
    });
  };

};