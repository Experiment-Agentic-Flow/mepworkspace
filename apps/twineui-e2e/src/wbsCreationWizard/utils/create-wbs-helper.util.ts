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

  public async createNewWBSAndEnableTableSharing(levelsToBeApplied: number, setsToBeDefined: number = 0, noOfChildsToBeAddedUnderAParent: number = 0): Promise<void> {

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

  public async createNewWBSAndCLAndassignWBSToAnItem(){
    await this.createNewWBS(3);
    await browser.sleep(2000);
    // await wbsItemsPage.addMultipleChildrenUnderAParentLevel(2, 3);
    await wbsItemsPage.addMultipleChildrenUnderEachParentLevel(2, 3, 1);
    await navigateToSLTFromWBSUtil.clickBreadcrumb();
    await browser.sleep(1000);
    await systemLevelTablePage.clickEnableDisableWBSTableSharing(2);
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await itemsPage.addItem(0);
    await itemsPage.assignWBSsToAnItem(1);
    await itemsPage.clickBreadCrumb();
  }

};