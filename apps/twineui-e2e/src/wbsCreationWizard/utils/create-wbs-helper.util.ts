import { WBSCreationPage } from "../pages/wbs-creation.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { NavigateToSLTFromWBSUtil } from "../../wbsTable/util/navigation-helper.util";
import { WBSItemsPage } from "../../wbsTable/pages/wbs-items.page";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { browser } from "protractor";

const wbsCreationPage = new WBSCreationPage();
const systemLevelTablePage = new SystemLevelTablePage();
const navigateToSLTFromWBSUtil = new NavigateToSLTFromWBSUtil();
const wbsItemsPage = new WBSItemsPage();
const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();

export class CreateNewWBSUtil {

  public async createNewWBS(levelsToBeApplied: number) {
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
    await wbsCreationPage.editWBSName();
    await wbsCreationPage.editWBSHierarchyLevels(levelsToBeApplied);
    await wbsCreationPage.clickCreateButton();
  };

  public async createNewWBSAndEnableTableSharing(levelsToBeApplied: number): Promise<void> {

    await systemLevelTablePage.wbsTableNames.count().then(async (wbsTablesCount) => {
      if (wbsTablesCount <= 2) {
        for (let i = wbsTablesCount; i < 3; i++) {
          await systemLevelTablePage.clickNewTableButton();
          await systemLevelTablePage.selectWBSFromNewTable();
          await wbsCreationPage.editWBSName();
          await wbsCreationPage.editWBSHierarchyLevels(levelsToBeApplied);
          await wbsCreationPage.clickCreateButton();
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