import { WBSItemsPage } from "../pages/wbs-items.page";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { browser } from "protractor";

const wbsItemsPage = new WBSItemsPage();
const systemLevelTablePage = new SystemLevelTablePage();

const jsonSystemLevelTableData = require('../testData/data.json');

export class NavigateToSLTFromWBSUtil {

  public async clickBreadcrumb(): Promise<void> {
    await wbsItemsPage.breadcrumb.click();
    await waitForTextToBePresentInElement(systemLevelTablePage.sectionHeader, jsonSystemLevelTableData.expectedText.sectionHeader);
    await browser.sleep(2000);
  };

};