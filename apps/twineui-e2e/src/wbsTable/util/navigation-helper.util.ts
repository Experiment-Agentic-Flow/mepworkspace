import { WBSItemsPage } from "../pages/wbs-items.page";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { browser } from "protractor";
import { browserWaitUntilElementIsClickable } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

const wbsItemsPage = new WBSItemsPage();
const systemLevelTablePage = new SystemLevelTablePage();

const jsonSystemLevelTableData = require('../testData/data.json');

export class NavigateToSLTFromWBSUtil {
  static timeout = 60000;

  public async clickBreadcrumb() {
    await wbsItemsPage.breadcrumb.click();
    await browserWaitUntilElementIsClickable(systemLevelTablePage.newTablebutton, NavigateToSLTFromWBSUtil.timeout);
  };

};